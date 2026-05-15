from __future__ import annotations

import argparse
import json
import math
import sys
import warnings
from http.server import BaseHTTPRequestHandler
from pathlib import Path
from typing import Any

BASE_DIR = Path(__file__).resolve().parents[1]
MODEL_PATH = BASE_DIR / "models" / "car_price_model.pkl"
FEATURE_CONFIG_PATH = BASE_DIR / "data" / "feature_config.json"
MODEL_METADATA_PATH = BASE_DIR / "data" / "model_metadata.json"


def _patch_sklearn_pickle_compatibility() -> None:
    """Support Colab artifacts exported with scikit-learn 1.6.x on newer local sklearn."""
    try:
      import sklearn.compose._column_transformer as column_transformer
    except Exception:
      return

    if not hasattr(column_transformer, "_RemainderColsList"):
        class _RemainderColsList(list):
            pass

        column_transformer._RemainderColsList = _RemainderColsList


def _patch_loaded_estimator(estimator: Any, seen: set[int] | None = None) -> None:
    if seen is None:
        seen = set()

    object_id = id(estimator)
    if object_id in seen:
        return
    seen.add(object_id)

    if estimator.__class__.__name__ == "SimpleImputer":
        if not hasattr(estimator, "_fill_dtype") and hasattr(estimator, "_fit_dtype"):
            estimator._fill_dtype = estimator._fit_dtype

    if estimator.__class__.__name__ == "LinearRegression" and not hasattr(estimator, "tol"):
        estimator.tol = 1e-6

    for attribute in ("steps", "transformers", "transformers_"):
        if not hasattr(estimator, attribute):
            continue
        for item in getattr(estimator, attribute):
            if isinstance(item, tuple):
                for part in item:
                    if hasattr(part, "__dict__"):
                        _patch_loaded_estimator(part, seen)
            elif hasattr(item, "__dict__"):
                _patch_loaded_estimator(item, seen)


def load_json(path: Path) -> Any:
    with path.open("r", encoding="utf-8") as file:
        return json.load(file)


def load_model() -> Any:
    _patch_sklearn_pickle_compatibility()
    with warnings.catch_warnings():
        warnings.simplefilter("ignore")
        import joblib

        model = joblib.load(MODEL_PATH)
    _patch_loaded_estimator(model)
    return model


def get_feature_order() -> list[str]:
    metadata = load_json(MODEL_METADATA_PATH)
    features = metadata.get("features")
    if not isinstance(features, list) or not features:
        raise ValueError("model_metadata.json must contain a non-empty features list")
    return [str(feature) for feature in features]


def validate_payload(payload: dict[str, Any]) -> dict[str, Any]:
    feature_config = load_json(FEATURE_CONFIG_PATH)
    features = get_feature_order()
    cleaned: dict[str, Any] = {}

    for feature in features:
        if feature not in payload:
            raise ValueError(f"Missing required feature: {feature}")

        if feature in feature_config.get("numeric", {}):
            value = float(payload[feature])
            bounds = feature_config["numeric"][feature]
            if not math.isfinite(value):
                raise ValueError(f"{feature} must be a finite number")
            if value < float(bounds["min"]) or value > float(bounds["max"]):
                raise ValueError(f"{feature} must be between {bounds['min']} and {bounds['max']}")
            cleaned[feature] = value
            continue

        if feature in feature_config.get("categorical", {}):
            value = str(payload[feature])
            options = feature_config["categorical"][feature].get("options", [])
            if value not in options:
                raise ValueError(f"{feature} must be one of: {', '.join(options)}")
            cleaned[feature] = value
            continue

        cleaned[feature] = payload[feature]

    return cleaned


def format_prediction_label(prediction: float) -> str:
    return f"${prediction * 1000:,.0f}"


def predict_price(payload: dict[str, Any]) -> dict[str, Any]:
    import pandas as pd

    metadata = load_json(MODEL_METADATA_PATH)
    feature_order = get_feature_order()
    cleaned = validate_payload(payload)
    frame = pd.DataFrame([{feature: cleaned[feature] for feature in feature_order}], columns=feature_order)
    model = load_model()
    raw_prediction = float(model.predict(frame)[0])
    prediction = max(raw_prediction, 0.0)

    return {
        "success": True,
        "prediction": prediction,
        "raw_prediction": raw_prediction,
        "prediction_label": format_prediction_label(prediction),
        "unit": metadata.get("target_unit", "thousand_usd"),
        "input": cleaned,
        "model": {
            "name": metadata.get("model_name", "Linear Regression"),
            "rmse": metadata.get("rmse", 0),
            "r2_score": metadata.get("r2_score", 0),
        },
    }


def response_json(payload: dict[str, Any], status: int = 200) -> bytes:
    return json.dumps(payload, ensure_ascii=False).encode("utf-8")


class handler(BaseHTTPRequestHandler):
    def do_POST(self) -> None:
        try:
            content_length = int(self.headers.get("content-length", 0))
            body = self.rfile.read(content_length).decode("utf-8")
            payload = json.loads(body or "{}")
            result = predict_price(payload)
            status = 200
        except Exception as error:
            result = {"success": False, "message": str(error)}
            status = 400

        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.end_headers()
        self.wfile.write(response_json(result, status))


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--stdio", action="store_true")
    args = parser.parse_args()

    if args.stdio:
        try:
            payload = json.loads(sys.stdin.read() or "{}")
            print(json.dumps(predict_price(payload), ensure_ascii=False))
        except Exception as error:
            print(json.dumps({"success": False, "message": str(error)}, ensure_ascii=False))
            raise SystemExit(1)


if __name__ == "__main__":
    main()

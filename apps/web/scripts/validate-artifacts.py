from __future__ import annotations

import importlib.util
import json
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parents[1]
REQUIRED_FILES = [
    BASE_DIR / "models" / "car_price_model.pkl",
    BASE_DIR / "data" / "top_10_cars.json",
    BASE_DIR / "data" / "recommendation_stats.json",
    BASE_DIR / "data" / "model_metadata.json",
    BASE_DIR / "data" / "feature_config.json",
]


def load_json(path: Path):
    with path.open("r", encoding="utf-8") as file:
        return json.load(file)


def load_predict_module():
    module_path = BASE_DIR / "api" / "predict.py"
    spec = importlib.util.spec_from_file_location("predict_api", module_path)
    if spec is None or spec.loader is None:
        raise RuntimeError("Unable to load predict.py")
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def main() -> None:
    for path in REQUIRED_FILES:
        if not path.exists():
            raise FileNotFoundError(path)

    metadata = load_json(BASE_DIR / "data" / "model_metadata.json")
    feature_config = load_json(BASE_DIR / "data" / "feature_config.json")
    recommendation = load_json(BASE_DIR / "data" / "recommendation_stats.json")
    top_cars = load_json(BASE_DIR / "data" / "top_10_cars.json")

    if len(top_cars) != 10:
        raise ValueError("top_10_cars.json must contain exactly 10 records")

    features = metadata.get("features", [])
    numeric = feature_config.get("numeric", {})
    categorical = feature_config.get("categorical", {})
    missing_config = [feature for feature in features if feature not in numeric and feature not in categorical]
    if missing_config:
        raise ValueError(f"Missing feature configuration: {missing_config}")

    payload = {feature: recommendation["recommended_specs"][feature] for feature in features}
    predict_api = load_predict_module()
    result = predict_api.predict_price(payload)

    if not result.get("success"):
        raise RuntimeError(result)

    print("Artifact validation passed")
    print(f"Features: {len(features)}")
    print(f"Prediction: {result['prediction_label']}")
    print(f"Model: {result['model']['name']}")


if __name__ == "__main__":
    main()

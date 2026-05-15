# Car Value Intelligence

Car Value Intelligence is a Data Science final project web application for car price prediction and market-based car specification recommendation.

The machine learning workflow is trained in Google Colab using the `Car_sales.xls` dataset. The web application does not train the model at runtime. It only loads exported artifacts from Colab, including the Linear Regression model, model metadata, recommendation statistics, feature configuration, and top-selling car data.

## Overview

This project helps answer two main questions:

- What car specifications are currently performing well in the market?
- What is the estimated car price based on selected vehicle specifications?

The application provides a browser-based interface where users can input vehicle specifications, validate whether the values are reasonable, and receive an estimated price from the trained Linear Regression model.

## Features

- Car price prediction using a trained Linear Regression model.
- Input form for vehicle specifications.
- Consistency warnings for unusual or mismatched user inputs.
- Recommended specifications based on top-selling cars.
- Top 10 car sales analytics table and chart.
- Model evaluation summary with RMSE and R2 Score.
- Responsive dark automotive-themed interface.
- PNG logo and favicon assets.
- Deployment-ready monorepo structure.

## Tech Stack

- pnpm workspace monorepo
- Next.js App Router
- React
- TypeScript
- Tailwind CSS
- Recharts
- Zod
- Python model loader for `car_price_model.pkl`

## Model Artifacts

The exported Google Colab artifacts are stored in the web app directory:

```txt
apps/web/models/car_price_model.pkl
apps/web/data/top_10_cars.json
apps/web/data/recommendation_stats.json
apps/web/data/model_metadata.json
apps/web/data/feature_config.json
```

Artifact roles:

| File | Purpose |
|---|---|
| `car_price_model.pkl` | Trained Linear Regression model |
| `model_metadata.json` | Model name, target, features, RMSE, R2 Score, and train/test split |
| `top_10_cars.json` | Top 10 cars by sales |
| `recommendation_stats.json` | Recommended market-oriented car specification values |
| `feature_config.json` | Input feature configuration used by the web form and prediction API |

## Getting Started

Install dependencies:

```bash
pnpm install
```

Run the development server:

```bash
pnpm dev
```

Open the app in your browser:

```txt
http://localhost:3000
```

If port `3000` is already used, Next.js may start on another available port.

## Validation

Run the project quality checks:

```bash
pnpm lint
pnpm typecheck
pnpm build
python apps/web/scripts/validate-artifacts.py
python -m py_compile apps/web/api/predict.py
```

These commands validate the frontend, TypeScript types, production build, model artifacts, and Python prediction loader syntax.

## Prediction Flow

1. The user fills in car specification inputs in the web form.
2. The frontend validates empty, negative, out-of-range, or inconsistent values.
3. The request is sent to `POST /api/predict`.
4. The backend prepares a DataFrame using the feature order from `feature_config.json`.
5. The trained Linear Regression model returns the predicted price.
6. The UI displays the estimated price and input summary.

## Deployment Notes

The project is prepared for Vercel-style deployment.

Important constraints:

- Do not train the model during deployment.
- Keep training and model evaluation in Google Colab.
- Keep the exported artifact paths consistent with the loader.
- Do not remove `Power_perf_factor` if the current model was trained with that feature.


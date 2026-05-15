# AutoPrice AI

Web app final project Sains Data untuk rekomendasi spesifikasi mobil yang laku di pasar dan prediksi harga mobil berdasarkan artifact training Google Colab.

## Stack

- Monorepo pnpm
- Next.js App Router
- TypeScript
- Tailwind CSS
- Recharts
- Zod
- Python model loader untuk `car_price_model.pkl`

## Artifact

Artifact Colab ditempatkan di:

```txt
apps/web/models/car_price_model.pkl
apps/web/data/top_10_cars.json
apps/web/data/recommendation_stats.json
apps/web/data/model_metadata.json
apps/web/data/feature_config.json
```

## Development

```bash
pnpm install
pnpm dev
```

## Quality Gates

```bash
pnpm lint
pnpm typecheck
pnpm build
python apps/web/scripts/validate-artifacts.py
python -m py_compile apps/web/api/predict.py
```

## Deployment

Target deployment adalah Vercel. Training model tidak dilakukan di deployment; aplikasi hanya membaca artifact hasil export dari Google Colab.

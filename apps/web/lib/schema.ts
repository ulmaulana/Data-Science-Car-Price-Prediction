import { z } from "zod";
import type { FeatureConfig, ModelMetadata } from "./types";

export function buildPredictionSchema(config: FeatureConfig, metadata: ModelMetadata) {
  const shape: Record<string, z.ZodTypeAny> = {};

  for (const feature of metadata.features) {
    if (feature in config.numeric) {
      const bounds = config.numeric[feature];
      shape[feature] = z.coerce
        .number({ error: `${feature} wajib berupa angka.` })
        .min(bounds.min, `${feature} minimal ${bounds.min}.`)
        .max(bounds.max, `${feature} maksimal ${bounds.max}.`);
      continue;
    }

    if (feature in config.categorical) {
      const options = config.categorical[feature].options;
      shape[feature] = z.string().min(1, `${feature} wajib diisi.`).refine((value) => options.includes(value), {
        message: `${feature} harus dipilih dari opsi yang tersedia.`,
      });
      continue;
    }

    shape[feature] = z.union([z.string(), z.number()]);
  }

  return z.object(shape);
}

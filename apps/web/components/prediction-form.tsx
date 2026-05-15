"use client";

import { useMemo, useRef, useState } from "react";
import { ZodError } from "zod";
import { buildPredictionSchema } from "@/lib/schema";
import type { FeatureConfig, ModelMetadata, PredictionInput, PredictionResponse } from "@/lib/types";
import { humanizeFeatureName } from "@/lib/format";
import { Button } from "./ui/button";
import { PredictionResult } from "./prediction-result";

type PredictionFormProps = {
  featureConfig: FeatureConfig;
  metadata: ModelMetadata;
};

type FormErrors = Record<string, string>;

function buildDefaultInput(config: FeatureConfig, metadata: ModelMetadata): PredictionInput {
  return Object.fromEntries(
    metadata.features.map((feature) => {
      if (feature in config.numeric) return [feature, config.numeric[feature].default];
      if (feature in config.categorical) return [feature, config.categorical[feature].default];
      return [feature, ""];
    }),
  );
}

export function PredictionForm({ featureConfig, metadata }: PredictionFormProps) {
  const [formState, setFormState] = useState<PredictionInput>(() => buildDefaultInput(featureConfig, metadata));
  const [errors, setErrors] = useState<FormErrors>({});
  const [result, setResult] = useState<PredictionResponse | null>(null);
  const [serverError, setServerError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const resultRef = useRef<HTMLDivElement>(null);

  const schema = useMemo(() => buildPredictionSchema(featureConfig, metadata), [featureConfig, metadata]);

  function updateField(name: string, value: string) {
    setFormState((current) => ({ ...current, [name]: value }));
    setErrors((current) => {
      const next = { ...current };
      delete next[name];
      return next;
    });
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setServerError("");
    setResult(null);

    try {
      const payload = schema.parse(formState);
      setErrors({});
      setIsLoading(true);

      const response = await fetch("/api/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await response.json()) as PredictionResponse;

      if (!response.ok || !data.success) {
        throw new Error(data.message ?? "Prediction request failed.");
      }

      setResult(data);
      requestAnimationFrame(() => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }));
    } catch (error) {
      if (error instanceof ZodError) {
        const nextErrors: FormErrors = {};
        for (const issue of error.issues) {
          const key = String(issue.path[0]);
          nextErrors[key] = issue.message;
        }
        setErrors(nextErrors);
      } else {
        setServerError(error instanceof Error ? error.message : "Prediction request failed.");
      }
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <section id="predict" className="border-b border-hairline py-16 md:py-24">
      <div className="container-shell">
        <div className="mb-10 max-w-3xl">
          <p className="section-label">Prediction</p>
          <h2 className="mt-3 text-3xl font-medium leading-tight md:text-5xl">Input spesifikasi mobil</h2>
          <p className="mt-4 text-sm leading-7 text-body md:text-base">
            Form mengikuti urutan fitur dari artifact model agar prediksi konsisten dengan training Linear
            Regression di Google Colab.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1.08fr_0.92fr]">
          <form onSubmit={handleSubmit} className="sharp-panel p-6 md:p-8" noValidate>
            <div className="grid gap-5 md:grid-cols-2">
              {metadata.features.map((feature) => {
                if (feature in featureConfig.numeric) {
                  const bounds = featureConfig.numeric[feature];
                  return (
                    <label key={feature} className="block">
                      <span className="text-sm font-semibold text-white">{humanizeFeatureName(feature)}</span>
                      <input
                        className="mt-2 h-12 w-full rounded-sm border border-hairline bg-canvas px-4 text-sm text-white outline-none transition focus:border-primary"
                        type="number"
                        min={bounds.min}
                        max={bounds.max}
                        step="any"
                        value={String(formState[feature] ?? "")}
                        onChange={(event) => updateField(feature, event.target.value)}
                      />
                      <span className="mt-1 block text-xs text-muted">
                        Range {bounds.min} - {bounds.max}
                      </span>
                      {errors[feature] ? <span className="mt-1 block text-xs text-warning">{errors[feature]}</span> : null}
                    </label>
                  );
                }

                const categorical = featureConfig.categorical[feature];
                return (
                  <label key={feature} className="block">
                    <span className="text-sm font-semibold text-white">{humanizeFeatureName(feature)}</span>
                    <select
                      className="mt-2 h-12 w-full rounded-sm border border-hairline bg-canvas px-4 text-sm text-white outline-none transition focus:border-primary"
                      value={String(formState[feature] ?? "")}
                      onChange={(event) => updateField(feature, event.target.value)}
                    >
                      {categorical.options.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                    {errors[feature] ? <span className="mt-1 block text-xs text-warning">{errors[feature]}</span> : null}
                  </label>
                );
              })}
            </div>

            {serverError ? (
              <div className="mt-6 border border-warning bg-warning/10 p-4 text-sm text-white">{serverError}</div>
            ) : null}

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Button type="submit" disabled={isLoading} className="w-full sm:w-auto">
                {isLoading ? "Predicting" : "Predict Price"}
              </Button>
              <p className="text-xs leading-5 text-muted">
                Input kosong, negatif, atau di luar range artifact akan ditolak sebelum request dikirim.
              </p>
            </div>
          </form>

          <div ref={resultRef}>
            <PredictionResult result={result} fallbackInput={formState} />
          </div>
        </div>
      </div>
    </section>
  );
}

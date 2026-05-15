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

type InputFeedback = {
  summaryWarnings: string[];
  fieldIssues: Record<string, string[]>;
};

function buildDefaultInput(config: FeatureConfig, metadata: ModelMetadata): PredictionInput {
  return Object.fromEntries(
    metadata.features.map((feature) => {
      if (feature in config.numeric) return [feature, config.numeric[feature].default];
      if (feature in config.categorical) return [feature, config.categorical[feature].default];
      return [feature, ""];
    }),
  );
}

function toNumericValue(value: string | number | undefined): number {
  if (typeof value === "number") return value;
  return Number(String(value ?? "").replace(",", "."));
}

function relativeChange(value: number, baseline: number): number {
  if (!Number.isFinite(value) || !Number.isFinite(baseline) || baseline === 0) return 0;
  return Math.abs(value - baseline) / Math.abs(baseline);
}

function formatSpecValue(value: number): string {
  return Number.isInteger(value) ? String(value) : value.toFixed(1);
}

function addFieldIssue(fieldIssues: Record<string, string[]>, field: string, message: string) {
  fieldIssues[field] = [...(fieldIssues[field] ?? []), message];
}

const PREMIUM_MANUFACTURERS = new Set([
  "Acura",
  "Audi",
  "BMW",
  "Cadillac",
  "Infiniti",
  "Jaguar",
  "Lexus",
  "Lincoln",
  "Mercedes-B",
  "Porsche",
  "Saab",
  "Volvo",
]);

function buildInputFeedback(formState: PredictionInput, config: FeatureConfig): InputFeedback {
  const summaryWarnings: string[] = [];
  const fieldIssues: Record<string, string[]> = {};
  const defaults = config.numeric;

  for (const [feature, bounds] of Object.entries(config.numeric)) {
    const rawValue = formState[feature];
    const rawText = String(rawValue ?? "").trim();
    const value = toNumericValue(rawValue);

    if (rawText.length === 0) {
      addFieldIssue(fieldIssues, feature, `DANGER: wajib diisi. Isi angka minimal ${bounds.min} dan maksimal ${bounds.max}.`);
      continue;
    }

    if (!Number.isFinite(value)) {
      addFieldIssue(fieldIssues, feature, `DANGER: harus berupa angka. Range valid: ${bounds.min} - ${bounds.max}.`);
      continue;
    }

    if (value < bounds.min) {
      addFieldIssue(fieldIssues, feature, `DANGER: nilai terlalu kecil. Minimal ${bounds.min}, maksimal ${bounds.max}.`);
    }

    if (value > bounds.max) {
      addFieldIssue(fieldIssues, feature, `DANGER: nilai terlalu besar. Minimal ${bounds.min}, maksimal ${bounds.max}.`);
    }
  }

  const horsepower = toNumericValue(formState.Horsepower);
  const powerPerfFactor = toNumericValue(formState.Power_perf_factor);
  const engineSize = toNumericValue(formState.Engine_size);
  const fuelEfficiency = toNumericValue(formState.Fuel_efficiency);
  const length = toNumericValue(formState.Length);
  const curbWeight = toNumericValue(formState.Curb_weight);
  const manufacturer = String(formState.Manufacturer ?? "");
  const isPremiumManufacturer = PREMIUM_MANUFACTURERS.has(manufacturer);
  const hasLargeBody = length >= 190 || curbWeight >= 3.3;
  const hasSmallPowertrain = engineSize <= 1.5 || horsepower <= 100;
  const hasHighPowerFactorForSmallPowertrain = powerPerfFactor >= 55 && hasSmallPowertrain;

  const horsepowerChanged = relativeChange(horsepower, defaults.Horsepower?.default ?? horsepower) > 0.1;
  const powerFactorUnchanged = relativeChange(powerPerfFactor, defaults.Power_perf_factor?.default ?? powerPerfFactor) < 0.05;
  const engineChanged = relativeChange(engineSize, defaults.Engine_size?.default ?? engineSize) > 0.1;
  const horsepowerUnchanged = relativeChange(horsepower, defaults.Horsepower?.default ?? horsepower) < 0.05;

  if (horsepowerChanged && powerFactorUnchanged) {
    const suggestedPowerFactorMin = horsepower * 0.4;
    const suggestedPowerFactorMax = horsepower * 0.55;
    summaryWarnings.push(
      "Horsepower berubah cukup jauh, tetapi Power Perf Factor masih mendekati nilai rekomendasi. Sesuaikan keduanya agar input lebih realistis.",
    );
    addFieldIssue(
      fieldIssues,
      "Horsepower",
      `DANGER: Horsepower ${formatSpecValue(horsepower)} berubah dari rekomendasi, tetapi Power Perf Factor masih ${formatSpecValue(powerPerfFactor)}. Untuk Power Perf Factor tersebut, Horsepower lebih nyambung jika tidak terlalu jauh dari pola rekomendasi; jika Horsepower tetap ${formatSpecValue(horsepower)}, Power Perf Factor sebaiknya sekitar ${formatSpecValue(suggestedPowerFactorMin)} - ${formatSpecValue(suggestedPowerFactorMax)}.`,
    );
    addFieldIssue(
      fieldIssues,
      "Power_perf_factor",
      `DANGER: Power Perf Factor masih ${formatSpecValue(powerPerfFactor)}. Untuk Horsepower ${formatSpecValue(horsepower)}, nilai yang lebih nyambung sekitar ${formatSpecValue(suggestedPowerFactorMin)} - ${formatSpecValue(suggestedPowerFactorMax)}.`,
    );
  }

  if (Number.isFinite(horsepower) && Number.isFinite(powerPerfFactor) && horsepower >= 175 && powerPerfFactor < horsepower * 0.4) {
    const suggestedPowerFactorMin = horsepower * 0.4;
    const suggestedPowerFactorMax = horsepower * 0.55;
    const suggestedHorsepowerMin = powerPerfFactor / 0.5;
    const suggestedHorsepowerMax = powerPerfFactor / 0.4;
    summaryWarnings.push(
      "Power Perf Factor terlihat terlalu rendah untuk horsepower tersebut. Kombinasi seperti ini bisa membuat model memberi prediksi tidak stabil.",
    );
    addFieldIssue(
      fieldIssues,
      "Power_perf_factor",
      `DANGER: terlalu rendah untuk Horsepower ${formatSpecValue(horsepower)}. Untuk Horsepower ini, Power Perf Factor yang lebih nyambung sekitar ${formatSpecValue(suggestedPowerFactorMin)} - ${formatSpecValue(suggestedPowerFactorMax)}.`,
    );
    addFieldIssue(
      fieldIssues,
      "Horsepower",
      `DANGER: jika Power Perf Factor tetap ${formatSpecValue(powerPerfFactor)}, Horsepower yang lebih nyambung sekitar ${formatSpecValue(suggestedHorsepowerMin)} - ${formatSpecValue(suggestedHorsepowerMax)}. Jika ingin Horsepower ${formatSpecValue(horsepower)}, naikkan Power Perf Factor.`,
    );
  }

  if (engineChanged && horsepowerUnchanged) {
    summaryWarnings.push(
      "Engine Size berubah, tetapi Horsepower hampir tidak berubah. Biasanya kapasitas mesin dan horsepower perlu bergerak lebih konsisten.",
    );
    addFieldIssue(
      fieldIssues,
      "Engine_size",
      `DANGER: Engine Size ${formatSpecValue(engineSize)} berubah jauh dari rekomendasi, tetapi Horsepower masih ${formatSpecValue(horsepower)}. Untuk Engine Size ini, sesuaikan Horsepower agar tenaga mesin lebih konsisten.`,
    );
    addFieldIssue(
      fieldIssues,
      "Horsepower",
      `DANGER: cek lagi Horsepower ${formatSpecValue(horsepower)} agar konsisten dengan Engine Size ${formatSpecValue(engineSize)}.`,
    );
  }

  if (Number.isFinite(fuelEfficiency) && Number.isFinite(horsepower) && fuelEfficiency >= 30 && horsepower >= 200) {
    summaryWarnings.push(
      "Fuel Efficiency tinggi dengan Horsepower tinggi jarang muncul pada pola data. Pertimbangkan menurunkan salah satunya.",
    );
    addFieldIssue(
      fieldIssues,
      "Fuel_efficiency",
      `DANGER: Fuel Efficiency ${formatSpecValue(fuelEfficiency)} tinggi jarang nyambung dengan Horsepower ${formatSpecValue(horsepower)}. Jika Horsepower tetap tinggi, Fuel Efficiency biasanya perlu lebih rendah; jika ingin Fuel Efficiency tinggi, turunkan Horsepower.`,
    );
    addFieldIssue(
      fieldIssues,
      "Horsepower",
      `DANGER: Horsepower ${formatSpecValue(horsepower)} perlu dicek ulang karena Fuel Efficiency juga tinggi di ${formatSpecValue(fuelEfficiency)}.`,
    );
  }

  if (isPremiumManufacturer && hasLargeBody && hasSmallPowertrain) {
    summaryWarnings.push(
      "Brand premium atau dimensi mobil besar terlihat tidak nyambung dengan Engine Size/Horsepower yang terlalu rendah. Prediksi bisa terlalu tinggi atau tidak realistis.",
    );
    addFieldIssue(
      fieldIssues,
      "Manufacturer",
      `DANGER: ${manufacturer} termasuk brand premium pada dataset. Jika memakai brand ini, Engine Size dan Horsepower sebaiknya tidak terlalu rendah.`,
    );
    addFieldIssue(
      fieldIssues,
      "Engine_size",
      `DANGER: Engine Size ${formatSpecValue(engineSize)} terlalu kecil untuk kombinasi ${manufacturer} dengan Length ${formatSpecValue(length)} dan Curb Weight ${formatSpecValue(curbWeight)}. Jika tetap memakai brand/dimensi ini, Engine Size lebih nyambung sekitar 3.0 - 4.6.`,
    );
    addFieldIssue(
      fieldIssues,
      "Horsepower",
      `DANGER: Horsepower ${formatSpecValue(horsepower)} terlalu rendah untuk ${manufacturer} dengan bodi besar. Jika brand/dimensi tetap, Horsepower lebih nyambung sekitar 180 - 300; jika Horsepower tetap rendah, pilih brand/dimensi yang lebih kecil.`,
    );
    addFieldIssue(
      fieldIssues,
      "Length",
      `DANGER: Length ${formatSpecValue(length)} menunjukkan bodi cukup besar. Jika Engine Size ${formatSpecValue(engineSize)} dan Horsepower ${formatSpecValue(horsepower)} tetap rendah, Length lebih nyambung dibuat lebih kompak sekitar 150 - 175.`,
    );
    addFieldIssue(
      fieldIssues,
      "Curb_weight",
      `DANGER: Curb Weight ${formatSpecValue(curbWeight)} cukup berat untuk Engine Size ${formatSpecValue(engineSize)} dan Horsepower ${formatSpecValue(horsepower)}. Jika tenaga tetap rendah, bobot lebih nyambung sekitar 1.9 - 2.7; jika bobot tetap, naikkan engine dan horsepower.`,
    );
  }

  if (hasHighPowerFactorForSmallPowertrain) {
    const suggestedHorsepowerMin = powerPerfFactor / 0.55;
    const suggestedHorsepowerMax = powerPerfFactor / 0.4;
    summaryWarnings.push(
      "Power Perf Factor terlihat terlalu tinggi untuk Engine Size atau Horsepower yang rendah. Fitur performa perlu konsisten dengan tenaga mesin.",
    );
    addFieldIssue(
      fieldIssues,
      "Power_perf_factor",
      `DANGER: Power Perf Factor ${formatSpecValue(powerPerfFactor)} terlalu tinggi untuk Engine Size ${formatSpecValue(engineSize)} dan Horsepower ${formatSpecValue(horsepower)}. Jika Horsepower tetap rendah, Power Perf Factor lebih nyambung sekitar 30 - 45; jika Power Perf Factor tetap ${formatSpecValue(powerPerfFactor)}, Horsepower lebih nyambung sekitar ${formatSpecValue(suggestedHorsepowerMin)} - ${formatSpecValue(suggestedHorsepowerMax)}.`,
    );
    addFieldIssue(
      fieldIssues,
      "Horsepower",
      `DANGER: Horsepower ${formatSpecValue(horsepower)} tidak seimbang dengan Power Perf Factor ${formatSpecValue(powerPerfFactor)}. Untuk Power Perf Factor ini, Horsepower lebih nyambung sekitar ${formatSpecValue(suggestedHorsepowerMin)} - ${formatSpecValue(suggestedHorsepowerMax)}.`,
    );
    addFieldIssue(
      fieldIssues,
      "Engine_size",
      `DANGER: Engine Size ${formatSpecValue(engineSize)} terlalu kecil untuk Power Perf Factor ${formatSpecValue(powerPerfFactor)}. Jika Power Perf Factor tetap tinggi, Engine Size lebih nyambung sekitar 2.5 - 4.0.`,
    );
  }

  return { summaryWarnings, fieldIssues };
}

function FieldIssueList({ issues }: { issues: string[] }) {
  if (issues.length === 0) return null;

  return (
    <div className="mt-2 space-y-2">
      {issues.map((issue) => (
        <div key={issue} className="flex gap-2 rounded-sm border border-warning bg-warning/10 p-3 text-xs leading-5 text-body">
          <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-warning text-[11px] font-black text-warning">
            !
          </span>
          <span>
            <span className="font-bold uppercase tracking-[0.08em] text-warning">Danger</span>
            <span className="text-muted"> - </span>
            {issue.replace(/^DANGER:\s*/, "")}
          </span>
        </div>
      ))}
    </div>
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
  const inputFeedback = useMemo(
    () => buildInputFeedback(formState, featureConfig),
    [formState, featureConfig],
  );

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
                const fieldId = `prediction-${feature}`;
                if (feature in featureConfig.numeric) {
                  const bounds = featureConfig.numeric[feature];
                  const issues = [
                    ...(inputFeedback.fieldIssues[feature] ?? []),
                    ...(errors[feature] ? [`DANGER: ${errors[feature]}`] : []),
                  ];
                  return (
                    <div key={feature} className="block">
                      <label htmlFor={fieldId} className="text-sm font-semibold text-white">
                        {humanizeFeatureName(feature)}
                      </label>
                      <input
                        id={fieldId}
                        className={`mt-2 h-12 w-full rounded-sm border bg-canvas px-4 text-sm text-white outline-none transition focus:border-primary ${
                          issues.length > 0 ? "border-warning" : "border-hairline"
                        }`}
                        type="number"
                        min={bounds.min}
                        max={bounds.max}
                        step="any"
                        aria-describedby={`${fieldId}-range ${issues.length > 0 ? `${fieldId}-issues` : ""}`.trim()}
                        value={String(formState[feature] ?? "")}
                        onChange={(event) => updateField(feature, event.target.value)}
                        onInput={(event) => updateField(feature, event.currentTarget.value)}
                      />
                      <span id={`${fieldId}-range`} className="mt-1 block text-xs text-muted">
                        Range {bounds.min} - {bounds.max}
                      </span>
                      <div id={`${fieldId}-issues`}>
                        <FieldIssueList issues={issues} />
                      </div>
                    </div>
                  );
                }

                const categorical = featureConfig.categorical[feature];
                const issues = [
                  ...(inputFeedback.fieldIssues[feature] ?? []),
                  ...(errors[feature] ? [`DANGER: ${errors[feature]}`] : []),
                ];
                return (
                  <div key={feature} className="block">
                    <label htmlFor={fieldId} className="text-sm font-semibold text-white">
                      {humanizeFeatureName(feature)}
                    </label>
                    <select
                      id={fieldId}
                      className={`mt-2 h-12 w-full rounded-sm border bg-canvas px-4 text-sm text-white outline-none transition focus:border-primary ${
                        issues.length > 0 ? "border-warning" : "border-hairline"
                      }`}
                      aria-describedby={issues.length > 0 ? `${fieldId}-issues` : undefined}
                      value={String(formState[feature] ?? "")}
                      onChange={(event) => updateField(feature, event.target.value)}
                    >
                      {categorical.options.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                    <div id={`${fieldId}-issues`}>
                      <FieldIssueList issues={issues} />
                    </div>
                  </div>
                );
              })}
            </div>

            {inputFeedback.summaryWarnings.length > 0 ? (
              <div className="mt-6 border border-warning bg-warning/10 p-4 text-sm leading-6 text-white">
                <p className="font-semibold text-warning">Peringatan konsistensi input</p>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-body">
                  {inputFeedback.summaryWarnings.map((warning) => (
                    <li key={warning}>{warning}</li>
                  ))}
                </ul>
                <p className="mt-3 text-xs text-muted">
                  Peringatan ini tidak memblokir prediksi, tetapi membantu menghindari kombinasi fitur yang bisa
                  menghasilkan output model tidak realistis.
                </p>
              </div>
            ) : null}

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

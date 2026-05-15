import { formatNumber } from "@/lib/format";
import type { ModelMetadata } from "@/lib/types";

type ModelEvaluationProps = {
  metadata: ModelMetadata;
};

export function ModelEvaluation({ metadata }: ModelEvaluationProps) {
  const steps = [
    "Business Understanding",
    "Data Understanding",
    "Data Preparation",
    "Modeling",
    "Evaluation",
    "Deployment",
  ];

  return (
    <section id="model" className="border-b border-hairline bg-canvasDeep py-16 md:py-24">
      <div className="container-shell">
        <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <p className="section-label">Model Evaluation</p>
            <h2 className="mt-3 text-3xl font-medium leading-tight md:text-5xl">Evaluasi Linear Regression</h2>
            <p className="mt-5 text-sm leading-7 text-body md:text-base">
              Model dilatih di Google Colab dengan pembagian data 80% training dan 20% testing. Web app ini hanya
              membaca artifact hasil training untuk deployment.
            </p>
            <p className="mt-4 border-l-4 border-primary pl-4 text-sm leading-6 text-muted">
              R2 sangat tinggi dapat dipengaruhi fitur yang sangat berkorelasi dengan harga, termasuk
              Power_perf_factor. Validasi dengan data baru tetap diperlukan untuk penggunaan nyata.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              ["Algorithm", metadata.model_name],
              ["Target", metadata.target],
              ["Train Size", `${metadata.train_size} rows`],
              ["Test Size", `${metadata.test_size} rows`],
              ["RMSE", formatNumber(metadata.rmse, 10)],
              ["R2 Score", formatNumber(metadata.r2_score, 4)],
            ].map(([label, value]) => (
              <div key={label} className="sharp-panel p-5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">{label}</p>
                <p className="mt-3 break-words text-xl font-semibold text-white numeric-tabular">{value}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-12 sharp-panel p-6 md:p-8">
          <div className="mb-7 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="section-label">CRISP-DM</p>
              <h3 className="mt-2 text-2xl font-semibold">Alur project data science</h3>
            </div>
            <p className="max-w-xl text-sm leading-6 text-muted">
              Bagian ini menegaskan bahwa web adalah tahap deployment dari proses analisis dan modeling yang
              dikerjakan di Colab.
            </p>
          </div>
          <div className="grid gap-3 md:grid-cols-3 xl:grid-cols-6">
            {steps.map((step, index) => (
              <div key={step} className="border border-hairline bg-canvas p-4">
                <p className="text-sm font-bold text-primary numeric-tabular">{String(index + 1).padStart(2, "0")}</p>
                <p className="mt-3 text-sm font-semibold text-white">{step}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

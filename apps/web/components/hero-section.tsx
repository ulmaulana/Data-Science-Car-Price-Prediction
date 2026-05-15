import type { ModelMetadata } from "@/lib/types";
import { formatNumber } from "@/lib/format";

type HeroSectionProps = {
  metadata: ModelMetadata;
};

export function HeroSection({ metadata }: HeroSectionProps) {
  return (
    <section className="relative overflow-hidden border-b border-hairline bg-canvasDeep">
      <div
        className="absolute inset-0 opacity-80"
        aria-hidden="true"
        style={{
          background:
            "linear-gradient(110deg, rgba(15,15,15,0.96) 0%, rgba(24,24,24,0.92) 42%, rgba(218,41,28,0.22) 100%)",
        }}
      />
      <div className="absolute right-[-12%] top-16 hidden h-[360px] w-[760px] -skew-x-12 border border-primary/30 bg-[linear-gradient(135deg,rgba(218,41,28,0.18),rgba(255,255,255,0.04)_35%,transparent_35%)] lg:block" />
      <div className="container-shell relative grid min-h-[620px] items-center gap-12 py-20 lg:grid-cols-[1.05fr_0.95fr] lg:py-28">
        <div>
          <p className="section-label">Data Science Final Project</p>
          <h1 className="mt-5 max-w-3xl text-5xl font-medium leading-[1.05] tracking-normal text-white md:text-7xl">
            Car Price Prediction System
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-8 text-body md:text-lg">
            Prediksi harga mobil berbasis Linear Regression dan rekomendasi spesifikasi berdasarkan data
            penjualan mobil terlaris.
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <a
              href="#predict"
              className="inline-flex h-12 w-full items-center justify-center border border-primary bg-primary px-8 text-sm font-bold uppercase tracking-[0.14em] transition hover:bg-primaryActive sm:w-auto"
            >
              Start Prediction
            </a>
            <a
              href="#analytics"
              className="inline-flex h-12 items-center justify-center border border-white/80 px-8 text-sm font-bold uppercase tracking-[0.14em] transition hover:border-primary"
            >
              View Analytics
            </a>
          </div>
        </div>
        <div className="sharp-panel p-6 md:p-8">
          <p className="section-label">Model Snapshot</p>
          <div className="mt-8 grid grid-cols-2 gap-px overflow-hidden border border-hairline bg-hairline">
            {[
              ["Algorithm", metadata.model_name],
              ["Train/Test", metadata.train_test_split],
              ["RMSE", formatNumber(metadata.rmse, 8)],
              ["R2 Score", formatNumber(metadata.r2_score, 4)],
            ].map(([label, value]) => (
              <div key={label} className="bg-surfaceSoft p-5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">{label}</p>
                <p className="mt-3 break-words text-xl font-semibold text-white numeric-tabular">{value}</p>
              </div>
            ))}
          </div>
          <p className="mt-5 text-sm leading-6 text-muted">
            Target prediksi adalah <span className="text-white">{metadata.target}</span> dengan satuan ribuan
            dolar. Model memakai artifact hasil training Google Colab, bukan training ulang di web app.
          </p>
        </div>
      </div>
    </section>
  );
}

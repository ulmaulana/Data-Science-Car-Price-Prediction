import { formatPriceThousands, humanizeFeatureName } from "@/lib/format";
import type { PredictionInput, PredictionResponse } from "@/lib/types";

type PredictionResultProps = {
  result: PredictionResponse | null;
  fallbackInput: PredictionInput;
};

export function PredictionResult({ result, fallbackInput }: PredictionResultProps) {
  const input = result?.input ?? fallbackInput;

  return (
    <aside className="sharp-panel h-full p-6 md:p-8">
      <p className="section-label">Estimated Price</p>
      <div className="mt-6 border-l-4 border-primary pl-5">
        <p className="text-5xl font-bold leading-none text-white numeric-tabular md:text-6xl">
          {result ? result.prediction_label : formatPriceThousands(0)}
        </p>
        <p className="mt-3 text-sm text-muted">
          {result
            ? `Predicted Price_in_thousands: ${result.prediction.toFixed(4)}`
            : "Hasil prediksi akan muncul setelah form dikirim."}
        </p>
        {result?.raw_prediction !== undefined && result.raw_prediction < 0 ? (
          <p className="mt-3 text-sm leading-6 text-warning">
            Raw output model bernilai {result.raw_prediction.toFixed(4)}. Karena harga tidak mungkin negatif,
            estimasi ditampilkan sebagai $0.
          </p>
        ) : null}
      </div>

      <div className="mt-8">
        <h3 className="text-lg font-semibold">Ringkasan Input</h3>
        <div className="mt-4 grid gap-3">
          {Object.entries(input).map(([key, value]) => (
            <div key={key} className="flex items-center justify-between gap-4 border-b border-hairline pb-3">
              <span className="text-sm text-muted">{humanizeFeatureName(key)}</span>
              <span className="text-right text-sm font-semibold text-white numeric-tabular">{String(value)}</span>
            </div>
          ))}
        </div>
      </div>

      <p className="mt-8 text-sm leading-6 text-muted">
        {result
          ? `Calculated with ${result.model.name}. RMSE ${result.model.rmse.toExponential(3)}, R2 ${result.model.r2_score}.`
          : "Isi semua variabel spesifikasi untuk mendapatkan estimasi harga."}
      </p>

      <div className="mt-6 border border-hairline bg-canvas p-4">
        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-primary">Sistem ini dibuat oleh</p>
        <div className="mt-3 grid gap-2 text-sm">
          <div className="flex items-center justify-between gap-4">
            <span className="text-muted">Nama</span>
            <span className="text-right font-semibold text-white">Maulana Yusup Sutendi</span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="text-muted">NPM</span>
            <span className="text-right font-semibold text-white numeric-tabular">237006154</span>
          </div>
        </div>
      </div>
    </aside>
  );
}

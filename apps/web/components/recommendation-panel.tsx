import { formatPriceThousands, humanizeFeatureName } from "@/lib/format";
import type { RecommendationStats } from "@/lib/types";

type RecommendationPanelProps = {
  recommendation: RecommendationStats;
};

export function RecommendationPanel({ recommendation }: RecommendationPanelProps) {
  const specs = Object.entries(recommendation.recommended_specs);

  return (
    <section id="recommendation" className="border-b border-hairline bg-canvasDeep py-16 md:py-24">
      <div className="container-shell">
        <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <p className="section-label">Market Recommendation</p>
            <h2 className="mt-3 text-3xl font-medium leading-tight md:text-5xl">
              Spesifikasi yang sedang laku di pasar
            </h2>
            <p className="mt-5 text-sm leading-7 text-body md:text-base">
              Rekomendasi dihitung dari rata-rata spesifikasi 10 mobil dengan penjualan tertinggi pada dataset.
              Basis data: {recommendation.basis}.
            </p>
            <div className="mt-8 border-l-4 border-primary pl-5">
              <p className="text-sm uppercase tracking-[0.12em] text-muted">Recommended Price</p>
              <p className="mt-2 text-4xl font-bold numeric-tabular">
                {formatPriceThousands(recommendation.predicted_price_in_thousands)}
              </p>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {specs.map(([key, value]) => (
              <div key={key} className="sharp-panel p-5">
                <div className="mb-5 h-1 w-10 bg-primary" />
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">
                  {humanizeFeatureName(key)}
                </p>
                <p className="mt-3 break-words text-2xl font-semibold text-white numeric-tabular">
                  {typeof value === "number" ? value.toFixed(value > 100 ? 1 : 2) : value}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

import { AppHeader } from "@/components/app-header";
import { HeroSection } from "@/components/hero-section";
import { ModelEvaluation } from "@/components/model-evaluation";
import { PredictionForm } from "@/components/prediction-form";
import { RecommendationPanel } from "@/components/recommendation-panel";
import { RevealOnScroll } from "@/components/reveal-on-scroll";
import { TopSalesChartLoader } from "@/components/top-sales-chart-loader";
import { getFeatureConfig, getModelMetadata, getRecommendationStats, getTopCars } from "@/lib/data";
import { formatPriceThousands, formatUnitsFromThousands } from "@/lib/format";

export default function Home() {
  const metadata = getModelMetadata();
  const featureConfig = getFeatureConfig();
  const recommendation = getRecommendationStats();
  const topCars = getTopCars();

  return (
    <>
      <AppHeader />
      <main>
        <RevealOnScroll>
          <HeroSection metadata={metadata} />
        </RevealOnScroll>
        <RevealOnScroll delay={80}>
          <section className="border-b border-hairline py-8">
            <div className="container-shell grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                ["Model", metadata.model_name],
                ["Features", `${metadata.features.length} variables`],
                ["Top Sales", `${formatUnitsFromThousands(topCars[0].Sales_in_thousands)} units`],
                ["Recommendation", formatPriceThousands(recommendation.predicted_price_in_thousands)],
              ].map(([label, value]) => (
                <div key={label} className="sharp-panel p-5">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">{label}</p>
                  <p className="mt-2 text-xl font-semibold text-white numeric-tabular">{value}</p>
                </div>
              ))}
            </div>
          </section>
        </RevealOnScroll>
        <RevealOnScroll>
          <PredictionForm featureConfig={featureConfig} metadata={metadata} />
        </RevealOnScroll>
        <RevealOnScroll>
          <RecommendationPanel recommendation={recommendation} />
        </RevealOnScroll>
        <RevealOnScroll>
          <section id="analytics" className="border-b border-hairline py-16 md:py-24">
            <div className="container-shell">
              <TopSalesChartLoader cars={topCars} />
              <div className="mt-6 overflow-x-auto border border-hairline">
                <table className="min-w-[980px] w-full border-collapse bg-surfaceSoft text-left text-sm">
                  <thead className="bg-canvasDeep text-[11px] uppercase tracking-[0.12em] text-muted">
                    <tr>
                      {[
                        "Rank",
                        "Manufacturer",
                        "Model",
                        "Sales Units",
                        "Price",
                        "Engine",
                        "HP",
                        "Fuel Eff.",
                        "Type",
                      ].map((header) => (
                        <th key={header} className="border-b border-hairline px-4 py-4 font-semibold">
                          {header}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {topCars.map((car, index) => (
                      <tr key={`${car.Manufacturer}-${car.Model}`} className="border-b border-hairline last:border-0">
                        <td className="px-4 py-4 font-bold text-primary numeric-tabular">{index + 1}</td>
                        <td className="px-4 py-4 text-white">{car.Manufacturer}</td>
                        <td className="px-4 py-4 text-white">{car.Model}</td>
                        <td className="px-4 py-4 numeric-tabular">
                          {formatUnitsFromThousands(car.Sales_in_thousands)}
                        </td>
                        <td className="px-4 py-4 numeric-tabular">{formatPriceThousands(car.Price_in_thousands)}</td>
                        <td className="px-4 py-4 numeric-tabular">{car.Engine_size.toFixed(1)}</td>
                        <td className="px-4 py-4 numeric-tabular">{car.Horsepower}</td>
                        <td className="px-4 py-4 numeric-tabular">{car.Fuel_efficiency}</td>
                        <td className="px-4 py-4">{car.Vehicle_type}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        </RevealOnScroll>
        <RevealOnScroll>
          <ModelEvaluation metadata={metadata} />
        </RevealOnScroll>
      </main>
      <footer className="bg-canvasDeep py-10">
        <div className="container-shell flex flex-col gap-3 text-sm text-muted md:flex-row md:items-center md:justify-between">
          <p>Car Value Intelligence - Final Project Sains Data</p>
          <p>Dataset: Car Sales | Model: Linear Regression</p>
        </div>
      </footer>
    </>
  );
}

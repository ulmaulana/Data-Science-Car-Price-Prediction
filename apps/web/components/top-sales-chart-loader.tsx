"use client";

import dynamic from "next/dynamic";
import type { TopCar } from "@/lib/types";

const TopSalesChart = dynamic(() => import("./top-sales-chart").then((mod) => mod.TopSalesChart), {
  ssr: false,
  loading: () => (
    <div className="sharp-panel p-5 md:p-8">
      <div className="mb-6">
        <p className="section-label">Top 10 Sales</p>
        <h3 className="mt-2 text-2xl font-semibold">10 mobil dengan penjualan tertinggi</h3>
      </div>
      <div className="h-[360px] w-full border border-hairline bg-canvas" />
    </div>
  ),
});

type TopSalesChartLoaderProps = {
  cars: TopCar[];
};

export function TopSalesChartLoader({ cars }: TopSalesChartLoaderProps) {
  return <TopSalesChart cars={cars} />;
}

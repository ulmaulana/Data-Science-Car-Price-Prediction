"use client";

import { useEffect, useRef, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatPriceThousands, formatUnitsFromThousands } from "@/lib/format";
import type { TopCar } from "@/lib/types";

type TopSalesChartProps = {
  cars: TopCar[];
};

export function TopSalesChart({ cars }: TopSalesChartProps) {
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const [chartWidth, setChartWidth] = useState(0);
  const chartData = cars.map((car, index) => ({
    name: `${index + 1}. ${car.Model}`,
    sales: car.Sales_in_thousands * 1000,
    price: car.Price_in_thousands,
  }));

  useEffect(() => {
    const element = chartContainerRef.current;
    if (!element) return;

    const observer = new ResizeObserver(([entry]) => {
      const nextWidth = Math.floor(entry?.contentRect.width ?? 0);
      if (nextWidth > 0) setChartWidth(nextWidth);
    });

    observer.observe(element);

    return () => observer.disconnect();
  }, []);

  return (
    <div className="sharp-panel p-5 md:p-8">
      <div className="mb-6 flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="section-label">Top 10 Sales</p>
          <h3 className="mt-2 text-2xl font-semibold">10 mobil dengan penjualan tertinggi</h3>
        </div>
        <p className="max-w-md text-sm leading-6 text-muted">
          Chart menampilkan estimasi unit terjual dan tabel di bawahnya menampilkan harga serta atribut
          spesifikasi utama.
        </p>
      </div>
      <div ref={chartContainerRef} className="h-[360px] w-full min-w-0">
        {chartWidth > 0 ? (
          <BarChart width={chartWidth} height={360} data={chartData} margin={{ top: 10, right: 12, left: 0, bottom: 70 }}>
            <CartesianGrid stroke="#3a3a3a" vertical={false} />
            <XAxis dataKey="name" interval={0} angle={-35} textAnchor="end" height={82} tick={{ fontSize: 12 }} />
            <YAxis tickFormatter={(value) => formatUnitsFromThousands(Number(value) / 1000)} width={74} />
            <Tooltip
              cursor={{ fill: "rgba(218,41,28,0.12)" }}
              contentStyle={{ background: "#181818", border: "1px solid #3a3a3a", color: "#ffffff" }}
              formatter={(value, name) =>
                name === "sales"
                  ? [formatUnitsFromThousands(Number(value) / 1000), "Sales Units"]
                  : [formatPriceThousands(Number(value)), "Price"]
              }
            />
            <Bar dataKey="sales" fill="#da291c" radius={0} />
          </BarChart>
        ) : (
          <div className="h-full w-full border border-hairline bg-canvas" />
        )}
      </div>
    </div>
  );
}

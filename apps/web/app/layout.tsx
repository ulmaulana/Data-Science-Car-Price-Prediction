import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  subsets: ["latin"],
  variable: "--font-geist-sans",
});

export const metadata: Metadata = {
  title: "AutoPrice AI | Car Price Prediction System",
  description: "Prediksi harga mobil dan rekomendasi spesifikasi berdasarkan data penjualan mobil.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className={geistSans.variable}>{children}</body>
    </html>
  );
}

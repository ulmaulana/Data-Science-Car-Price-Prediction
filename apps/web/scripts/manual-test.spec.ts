import { expect, test } from "@playwright/test";

test("homepage sections and prediction flow work", async ({ page }) => {
  await page.goto(process.env.PLAYWRIGHT_BASE_URL ?? "http://127.0.0.1:3000");

  await expect(page.getByRole("heading", { name: "Car Price Prediction System" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Input spesifikasi mobil" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Spesifikasi yang sedang laku di pasar" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "10 mobil dengan penjualan tertinggi" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Evaluasi Linear Regression" })).toBeVisible();

  const engineSize = page.getByLabel("Engine Size");
  const horsepower = page.getByLabel("Horsepower");
  await horsepower.fill("180");
  await expect(page.getByText("Peringatan konsistensi input")).toBeVisible();
  await expect(page.getByText("Power Perf Factor terlihat terlalu rendah")).toBeVisible();
  await expect(page.getByText("Danger").first()).toBeVisible();
  await expect(page.getByText("Power Perf Factor yang lebih nyambung sekitar 72 - 99")).toBeVisible();
  await horsepower.fill("156.5");

  await page.getByLabel("Manufacturer").selectOption("Cadillac");
  await engineSize.fill("1");
  await horsepower.fill("80");
  await page.getByLabel("Power Perf Factor").fill("67");
  await expect(page.getByText("Brand premium atau dimensi mobil besar")).toBeVisible();
  await expect(page.getByText("terlalu tinggi untuk Engine Size 1 dan Horsepower 80")).toBeVisible();

  await page.getByLabel("Manufacturer").selectOption("Ford");
  await engineSize.fill("2.98");
  await horsepower.fill("156.5");
  await page.getByLabel("Power Perf Factor").fill("63.30075989699999");

  await engineSize.fill("-1");
  await page.getByRole("button", { name: "Predict Price" }).click();
  await expect(page.getByText("Engine_size minimal 1.")).toBeVisible();

  await engineSize.fill("2.98");
  await page.getByRole("button", { name: "Predict Price" }).click();
  await expect(page.getByText("$18,589").first()).toBeVisible();
  await expect(page.getByText("Calculated with Linear Regression")).toBeVisible();
});

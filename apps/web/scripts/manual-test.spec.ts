import { expect, test } from "@playwright/test";

test("homepage sections and prediction flow work", async ({ page }) => {
  await page.goto("http://127.0.0.1:3001");

  await expect(page.getByRole("heading", { name: "Car Price Prediction System" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Input spesifikasi mobil" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Spesifikasi yang sedang laku di pasar" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "10 mobil dengan penjualan tertinggi" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Evaluasi Linear Regression" })).toBeVisible();

  const engineSize = page.getByLabel("Engine Size");
  await engineSize.fill("-1");
  await page.getByRole("button", { name: "Predict Price" }).click();
  await expect(page.getByText("Engine_size minimal 1.")).toBeVisible();

  await engineSize.fill("2.98");
  await page.getByRole("button", { name: "Predict Price" }).click();
  await expect(page.getByText("$18,589").first()).toBeVisible();
  await expect(page.getByText("Calculated with Linear Regression")).toBeVisible();
});

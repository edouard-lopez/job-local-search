import { test, expect } from "./fixtures.js";

test.describe("Zones de trajet (isochrones)", () => {
  test.beforeEach(async ({ page }) => { await page.goto("/"); });

  const group = (page) => page.getByRole("group", { name: "Filtrer par zone de trajet" });

  test("chaque isochrone a son bouton", async ({ page }) => {
    const labels = (await group(page).getByRole("button").allTextContents()).map((l) => l.trim().replace(/\s*\(\d+\)$/, ""));
    expect(labels).toEqual([
      "Orx · voiture 30 min", "Orx · vélo 20 min", "Orx · vélo 40 min",
      "Lasseube · voiture 30 min", "Bordeaux gare · vélo 30 min",
    ]);
  });

  test("choisir une zone la dessine et ne garde que ses offres", async ({ page }) => {
    const chip = group(page).getByRole("button", { name: /^Orx · voiture 30 min/ });
    const inside = Number((await chip.textContent()).match(/\((\d+)\)/)[1]);
    await expect(page.locator("path.isochrone")).toHaveCount(0);
    await chip.click();
    await expect(chip).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("path.isochrone")).toHaveCount(1);
    await expect(page.locator("path.isochrone")).toHaveAttribute("stroke", "#2563eb");
    await expect(page.getByRole("article")).toHaveCount(inside);
    await chip.click();
    await expect(page.locator("path.isochrone")).toHaveCount(0);
  });
});

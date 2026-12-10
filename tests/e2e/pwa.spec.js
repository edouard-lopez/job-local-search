import { test, expect } from "./fixtures.js";

test.describe("Appli installable", () => {
  test("la page déclare un manifeste et une couleur de thème", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator('link[rel="manifest"]')).toHaveCount(1);
    await expect(page.locator('meta[name="theme-color"]')).toHaveCount(2);
    await expect(page.locator('link[rel="apple-touch-icon"]')).toHaveCount(1);
  });

  test("le manifeste a les champs requis et des icônes 192, 512 et maskable", async ({ page, request }) => {
    await page.goto("/");
    const href = await page.locator('link[rel="manifest"]').getAttribute("href");
    const res = await request.get(new URL(href, page.url()).href);
    expect(res.ok()).toBe(true);
    const m = await res.json();
    expect(m).toMatchObject({ id: "./", start_url: "./", scope: "./", display: "standalone", lang: "fr" });
    expect(m.name).toBeTruthy();
    expect(m.short_name.length).toBeLessThanOrEqual(12);
    const sizes = m.icons.map((i) => i.sizes);
    expect(sizes).toEqual(expect.arrayContaining(["192x192", "512x512"]));
    expect(m.icons.some((i) => i.purpose === "maskable")).toBe(true);
    for (const icon of m.icons) {
      const img = await request.get(new URL(icon.src, res.url()).href);
      expect(img.ok(), icon.src).toBe(true);
      expect(img.headers()["content-type"]).toContain("image/png");
    }
  });
});

test.describe("Hors ligne et mise à jour", () => {
  test("après une première visite, l'appli s'ouvre hors ligne et le signale", async ({ page, context }) => {
    await page.goto("/");
    await page.evaluate(() => navigator.serviceWorker.ready);
    await page.reload();
    await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
    await context.setOffline(true);
    await page.reload();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Offres informatique autour d'Orx");
    await expect(page.getByRole("status").filter({ hasText: "Hors ligne" })).toBeVisible();
    await context.setOffline(false);
    await expect(page.getByRole("status").filter({ hasText: "Hors ligne" })).toBeHidden();
  });

  test("le styleguide montre le bandeau de nouvelle version", async ({ page }) => {
    await page.goto("/#/styleguide");
    const banner = page.getByTestId("update-banner");
    await expect(banner).toContainText("Nouvelle version disponible");
    await expect(banner.getByRole("button", { name: "Recharger" })).toBeVisible();
    await expect(banner.getByRole("button", { name: "Plus tard" })).toBeVisible();
  });
});

import { test, expect, nearOffer, card } from "./fixtures.js";

test.describe("Tri « À creuser » / « À exclure »", () => {
  test.beforeEach(async ({ page }) => { await page.goto("/"); });

  test("⭐ marque À creuser : le bouton CV remplace l'étoile", async ({ page }) => {
    const o = nearOffer();
    const c = card(page, o);
    await c.getByRole("button", { name: /Marquer .* À creuser/ }).click();
    await expect(c).toHaveAccessibleName(/^À creuser\./);
    await expect(c).toHaveCSS("border-left-color", "rgb(5, 150, 105)");
    await expect(c.getByRole("button", { name: /Marquer .* À creuser/ })).toHaveCount(0);
    const cv = c.getByRole("link", { name: /Générer un CV personnalisé/ });
    await expect(cv).toHaveAttribute("href", /\/actions\/workflows\/generate-application\.yml$/);
    await expect(cv).toHaveAccessibleName(new RegExp(`offre n° ${o.id}\\b`));
  });

  test("une offre À creuser a un bouton # id, à gauche du CV, qui copie l'id", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    const o = nearOffer();
    const c = card(page, o);
    await expect(c.getByRole("button", { name: /Copier l'id/ })).toHaveCount(0);
    await c.getByRole("button", { name: /Marquer .* À creuser/ }).click();
    const copy = c.getByRole("button", { name: new RegExp(`Copier l'id ${o.id}\\b`) });
    await expect(copy).toHaveText(`#${o.id}`);
    const [copyBox, cvBox] = [await copy.boundingBox(), await c.getByRole("link", { name: /Générer un CV/ }).boundingBox()];
    expect(copyBox.x).toBeLessThan(cvBox.x);
    await copy.click();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(String(o.id));
    await expect(copy).toHaveAttribute("title", "Id copié");
  });

  test("❌ sur une offre À creuser retire seulement le marquage", async ({ page }) => {
    const c = card(page, nearOffer());
    await c.getByRole("button", { name: /Marquer .* À creuser/ }).click();
    await c.getByRole("button", { name: /Retirer de À creuser/ }).click();
    await expect(c).not.toHaveAccessibleName(/^(À creuser|Exclue)\./);
    await expect(c.getByRole("button", { name: /Marquer .* À creuser/ })).toBeVisible();
    await expect(c.getByRole("button", { name: /Marquer comme exclue/ })).toBeVisible();
  });

  test("❌ exclut l'offre : elle se réduit et ne garde que ⭐", async ({ page }) => {
    const o = nearOffer();
    const c = card(page, o);
    await c.getByRole("button", { name: /Marquer comme exclue/ }).click();
    await expect(c).toHaveAccessibleName(/^Exclue\./);
    await expect(c.getByRole("button")).toHaveCount(1);
    await expect(c.getByRole("button", { name: /Marquer .* À creuser/ })).toBeVisible();
    await expect(c.getByText("Mission", { exact: true })).toHaveCount(0);
    expect(Number(await c.evaluate((el) => getComputedStyle(el).opacity))).toBeLessThan(1);
  });

  test("⭐ sur une offre exclue la passe en À creuser", async ({ page }) => {
    const c = card(page, nearOffer());
    await c.getByRole("button", { name: /Marquer comme exclue/ }).click();
    await c.getByRole("button", { name: /Marquer .* À creuser/ }).click();
    await expect(c).toHaveAccessibleName(/^À creuser\./);
  });

  test("le tri est conservé après rechargement", async ({ page }) => {
    const c = card(page, nearOffer());
    await c.getByRole("button", { name: /Marquer .* À creuser/ }).click();
    await page.reload();
    await expect(card(page, nearOffer())).toHaveAccessibleName(/^À creuser\./);
  });

  test("ordre : non traitées, puis À creuser, puis exclues, chaque groupe par date", async ({ page }) => {
    const cards = page.getByRole("article");
    const first = await cards.nth(0).getAttribute("data-id");
    const second = await cards.nth(1).getAttribute("data-id");
    await cards.nth(0).getByRole("button", { name: /^Marquer comme exclue/ }).click();
    await page.locator(`article[data-id="${second}"]`).getByRole("button", { name: /Marquer .* À creuser/ }).click();
    const ids = await cards.evaluateAll((els) => els.map((e) => e.dataset.id));
    expect(ids.at(-1)).toBe(first);
    expect(ids.at(-2)).toBe(second);
    const names = await cards.evaluateAll((els) => els.map((e) => e.getAttribute("aria-label")));
    const rank = (n) => (n.startsWith("Exclue.") ? 2 : n.startsWith("À creuser.") ? 1 : 0);
    expect(names.map(rank)).toEqual([...names.map(rank)].sort());
    const dates = await cards.evaluateAll((els) => els.filter((e) => !/^(Exclue|À creuser)\./.test(e.getAttribute("aria-label"))).map((e) => e.querySelector("time").textContent));
    expect(dates).toEqual([...dates].sort().reverse());
  });

  test("un séparateur nommé précède chaque groupe non vide", async ({ page }) => {
    const headings = page.locator("section[aria-labelledby] > h3");
    await expect(headings).toHaveText([/Non traitées/]);
    const cards = page.getByRole("article");
    await cards.nth(0).getByRole("button", { name: /^Marquer comme exclue/ }).click();
    await cards.nth(0).getByRole("button", { name: /Marquer .* À creuser/ }).click();
    await expect(headings).toHaveText([/Non traitées/, /À creuser \(1\)/, /Exclues \(1\)/]);
    await expect(page.getByRole("region", { name: /^Exclues/ }).getByRole("article")).toHaveCount(1);
  });

  test("masquer un groupe retire ses offres de la liste", async ({ page }) => {
    const cards = page.getByRole("article");
    const total = await cards.count();
    await cards.nth(0).getByRole("button", { name: /^Marquer comme exclue/ }).click();
    const hide = page.getByRole("group", { name: "Masquer" });
    await hide.getByLabel("Exclues").check();
    await expect(cards).toHaveCount(total - 1);
    await expect(page.getByRole("region", { name: /^Exclues/ })).toHaveCount(0);
    await hide.getByLabel("Non traitées").check();
    await expect(cards).toHaveCount(0);
    await hide.getByLabel("Exclues").uncheck();
    await expect(cards).toHaveCount(1);
  });
});

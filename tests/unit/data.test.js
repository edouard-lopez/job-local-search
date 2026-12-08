import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parseUpdates } from "../../src/domain/markdown.js";

/** The rules of SEARCH-CRITERIA.md, checked on the data the search workflow writes. */
const read = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), "utf8");
const offers = JSON.parse(read("data/offres-source.json"));
const ZONES = ["MACS", "Seignanx", "Bayonne", "Saint-Pierre-d'Irube", "Lasseube", "Bordeaux"];
const CONTRACTS = /^(CDI|CDD|Freelance|Intérim|Alternance|Fonction publique)/;
const words = (text) => text.split(/\s+/).filter(Boolean).length;

describe.each(offers.map((o) => [o.poste, o]))("offre « %s »", (_title, o) => {
  it("has a real https link", () => expect(o.lien).toMatch(/^https:\/\/\S+$/));
  it("is in a known zone", () => expect(ZONES).toContain(o.zone));
  it("has a known contract type", () => expect(o.contrat).toMatch(CONTRACTS));
  it("has scores between 0 and 5", () => {
    expect(o.score_techno).toBeGreaterThanOrEqual(0);
    expect(o.score_techno).toBeLessThanOrEqual(5);
    expect(o.score_libre).toBeGreaterThanOrEqual(0);
    expect(o.score_libre).toBeLessThanOrEqual(5);
  });
  it("has a mission of 250 words at most", () => expect(words(o.mission)).toBeLessThanOrEqual(250));
  it("has an ISO publication date, not in the future", () => {
    expect(o.publie).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(Date.parse(o.publie)).toBeLessThanOrEqual(Date.now());
  });
  it("is located in the south-west", () => {
    expect(o.lat).toBeGreaterThan(42.5);
    expect(o.lat).toBeLessThan(44.5);
    expect(o.lon).toBeGreaterThan(-2);
    expect(o.lon).toBeLessThan(0.5);
  });
  it("has a well-formed salary, when given", () => {
    if (!("salaire" in o)) return;
    expect(Object.keys(o.salaire).sort()).toEqual(["brut", "max", "min"]);
    expect(o.salaire.min).toBeLessThanOrEqual(o.salaire.max);
    expect(typeof o.salaire.brut).toBe("boolean");
  });
  it("keeps the salary in its field, not in the mission", () => expect(o.mission).not.toMatch(/k€/));
  it("has a title without the « H/F » mention", () => expect(o.poste).not.toMatch(/\b[HF]\s*\/\s*[HF]\b/));
});

describe("offres-source.json", () => {
  it("has one offer per link", () => {
    const links = offers.map((o) => o.lien);
    expect(new Set(links).size).toBe(links.length);
  });
});

describe("mises-a-jour.md", () => {
  const updates = parseUpdates(read("data/mises-a-jour.md"));

  it("gives each update its own title", () => {
    const titles = updates.map((u) => u.title);
    expect(new Set(titles).size).toBe(titles.length);
  });

  it("lists updates from the newest to the oldest", () => {
    const day = (t) => t.match(/(\d{2})\/(\d{2})\/(\d{4})/).slice(1).reverse().join("");
    const days = updates.map((u) => day(u.title));
    expect(days).toEqual([...days].sort().reverse());
  });

  it("puts only added and removed offers in diff blocks", () => {
    for (const { body } of updates) {
      for (const [, block] of body.matchAll(/```diff\n([\s\S]*?)```/g)) {
        for (const line of block.split("\n").filter(Boolean)) expect(line).toMatch(/^[+-] \S/);
      }
    }
  });
});

describe("sources-mairies.md", () => {
  it("keeps a short title", () => {
    const title = read("data/sources-mairies.md").split("\n")[0];
    expect(title.length).toBeLessThanOrEqual(80);
  });
});

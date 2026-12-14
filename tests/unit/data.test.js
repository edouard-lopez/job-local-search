import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parseUpdates } from "../../src/domain/markdown.js";

/** The rules of SEARCH-CRITERIA.md, checked on the data the search workflow writes. */
const read = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), "utf8");
const offers = JSON.parse(read("data/offres-source.json"));
const ZONES = ["MACS", "Seignanx", "Bayonne", "Saint-Pierre-d'Irube", "Lasseube", "Bordeaux", "Remote"];
const CONTRACTS = /^(CDI|CDD|Freelance|Fonction publique)/;
const REMOTE = ["complet", "hybride-1", "hybride-2", "inconnu"];
const SALARY_FLOOR = 50;
/** Box around the three zones: Orx, Lasseube (Pau, Oloron) and Bordeaux Métropole. */
const SOUTH_WEST = { lat: [42.5, 45.2], lon: [-2, 0.5] };
const inSouthWest = ({ lat, lon }) =>
  lat > SOUTH_WEST.lat[0] && lat < SOUTH_WEST.lat[1] && lon > SOUTH_WEST.lon[0] && lon < SOUTH_WEST.lon[1];
const words = (text) => text.split(/\s+/).filter(Boolean).length;

describe.each(offers.map((o) => [o.poste, o]))("offre « %s »", (_title, o) => {
  it("has a real https link", () => expect(o.lien).toMatch(/^https:\/\/\S+$/));
  it("is in a known zone", () => expect(ZONES).toContain(o.zone));
  it("has a known contract type", () => expect(o.contrat).toMatch(CONTRACTS));
  it("has an accepted remote-work value, when given", () => {
    if (!("teletravail" in o)) return;
    expect(REMOTE).toContain(o.teletravail);
  });
  it("is fully remote when outside the three zones", () => {
    if (o.zone === "Remote") expect(o.teletravail).toBe("complet");
  });
  it("reaches the salary floor, when a salary is given", () => {
    if ("salaire" in o) expect(o.salaire.max).toBeGreaterThanOrEqual(SALARY_FLOOR);
  });
  it("flags intermediaries with a boolean, when given", () => {
    if ("intermediaire" in o) expect(typeof o.intermediaire).toBe("boolean");
  });
  it("has a profile score between 0 and 5, when given", () => {
    if (!("score_profil" in o)) return;
    expect(o.score_profil).toBeGreaterThanOrEqual(0);
    expect(o.score_profil).toBeLessThanOrEqual(5);
  });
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
  it("is located in the south-west", () => expect(inSouthWest(o)).toBe(true));
  it("has a well-formed salary, when given", () => {
    if (!("salaire" in o)) return;
    expect(Object.keys(o.salaire).sort()).toEqual(["brut", "max", "min"]);
    expect(o.salaire.min).toBeLessThanOrEqual(o.salaire.max);
    expect(typeof o.salaire.brut).toBe("boolean");
  });
  it("keeps the salary in its field, not in the mission", () => expect(o.mission).not.toMatch(/k€/));
  it("has a title without the « H/F » mention", () => expect(o.poste).not.toMatch(/\b[HF]\s*\/\s*[HF]\b/));
});

describe("south-west box", () => {
  it.each([
    ["Orx", 43.6, -1.37],
    ["Oloron-Sainte-Marie", 43.19, -0.61],
    ["Bordeaux gare Saint-Jean", 44.8378, -0.5792],
    ["Mérignac", 44.84, -0.65],
  ])("contains %s", (_name, lat, lon) => expect(inSouthWest({ lat, lon })).toBe(true));
  it.each([["Paris", 48.86, 2.35], ["Toulouse", 43.6, 1.44]])("excludes %s", (_name, lat, lon) =>
    expect(inSouthWest({ lat, lon })).toBe(false));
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

import { describe, expect, it } from "vitest";
import { ISOCHRONES, contains, isochronesOf } from "../../src/domain/isochrones.js";

const square = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1], [x0, y0]];
const polygon = (...rings) => ({ type: "Polygon", coordinates: rings });

describe("contains", () => {
  it("finds a point inside a polygon", () => {
    expect(contains(polygon(square(0, 0, 10, 10)), { lat: 5, lon: 5 })).toBe(true);
  });

  it("rejects a point outside", () => {
    expect(contains(polygon(square(0, 0, 10, 10)), { lat: 5, lon: 15 })).toBe(false);
  });

  it("rejects a point inside a hole", () => {
    expect(contains(polygon(square(0, 0, 10, 10), square(4, 4, 6, 6)), { lat: 5, lon: 5 })).toBe(false);
  });

  it("handles multi-polygons", () => {
    const multi = { type: "MultiPolygon", coordinates: [[square(0, 0, 1, 1)], [square(5, 5, 6, 6)]] };
    expect(contains(multi, { lat: 5.5, lon: 5.5 })).toBe(true);
  });
});

describe("ISOCHRONES", () => {
  it("lists each zone once, with a unique label", () => {
    const labels = ISOCHRONES.map((i) => i.label);
    expect(labels).toEqual([
      "Orx · voiture 30 min",
      "Orx · vélo 20 min",
      "Orx · vélo 40 min",
      "Lasseube · voiture 30 min",
      "Bordeaux gare · vélo 30 min",
    ]);
  });

  it("gives each zone a geometry and a colour", () => {
    for (const iso of ISOCHRONES) {
      expect(["Polygon", "MultiPolygon"]).toContain(iso.geometry.type);
      expect(iso.color).toMatch(/^#[0-9a-f]{6}$/);
    }
  });
});

describe("isochronesOf", () => {
  it("places Orx itself in all Orx zones only", () => {
    expect(isochronesOf({ lat: 43.6036, lon: -1.3767 })).toEqual(["Orx · voiture 30 min", "Orx · vélo 20 min", "Orx · vélo 40 min"]);
  });

  it("places central Pau in the Lasseube zone", () => {
    expect(isochronesOf({ lat: 43.2951, lon: -0.3708 })).toEqual(["Lasseube · voiture 30 min"]);
  });

  it("places Bordeaux Saint-Jean station in the Bordeaux zone", () => {
    expect(isochronesOf({ lat: 44.8256, lon: -0.5563 })).toEqual(["Bordeaux gare · vélo 30 min"]);
  });
});

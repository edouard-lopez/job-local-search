import orxCar from "../../data/orx-isochrone-voiture-30min.geojson?raw";
import orxBike from "../../data/orx-isochrone-velo-40min.geojson?raw";
import lasseubeCar from "../../data/lasseube-isochrone-voiture-30min.geojson?raw";
import bordeauxBike from "../../data/bordeaux-gare-isochrone-velo-30min.geojson?raw";

/**
 * Travel-time zones (isochrones) from data/*.geojson.
 * A file can hold several bands: each feature's `value` is its travel time in seconds.
 */
const COLORS = { car: "#2563eb", bike: "#16a34a", bikeNear: "#15803d" };
const MODES = { car: "voiture", bike: "vélo" };

function zones(raw, place, mode) {
  const features = [...JSON.parse(raw).features].sort((a, b) => a.properties.value - b.properties.value);
  return features.map((f, i) => {
    const minutes = Math.round(f.properties.value / 60);
    const near = mode === "bike" && features.length > 1 && i === 0;
    return { label: `${place} · ${MODES[mode]} ${minutes} min`, mode, minutes, color: COLORS[near ? "bikeNear" : mode], geometry: f.geometry };
  });
}

export const ISOCHRONES = [
  ...zones(orxCar, "Orx", "car"),
  ...zones(orxBike, "Orx", "bike"),
  ...zones(lasseubeCar, "Lasseube", "car"),
  ...zones(bordeauxBike, "Bordeaux gare", "bike"),
];

/** Ray casting on one ring of [lon, lat] points. */
function inRing([x, y], ring) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

const inPolygon = (point, [outer, ...holes]) => inRing(point, outer) && !holes.some((h) => inRing(point, h));

/** True when the place ({ lat, lon }) is inside the Polygon or MultiPolygon. */
export function contains(geometry, { lat, lon }) {
  const polygons = geometry.type === "MultiPolygon" ? geometry.coordinates : [geometry.coordinates];
  return polygons.some((p) => inPolygon([lon, lat], p));
}

/** Labels of the isochrones that contain the place. */
export const isochronesOf = (place) => ISOCHRONES.filter((iso) => contains(iso.geometry, place)).map((iso) => iso.label);

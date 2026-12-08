<script setup>
import { onMounted, onBeforeUnmount, watch } from "vue";
import L from "leaflet";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";
import { useOffersStore } from "../../stores/offers.js";
import { useRouteStore } from "../../stores/route.js";
import { ORX, ROUTE_COLORS } from "../../domain/geo.js";
import { ISOCHRONES } from "../../domain/isochrones.js";
import { safeUrl } from "../../domain/text.js";
import { t } from "../../i18n/index.js";

// Bundlers break Leaflet's default icon URLs: point them at the bundled files.
L.Icon.Default.mergeOptions({ iconUrl: markerIcon, iconRetinaUrl: markerIcon2x, shadowUrl: markerShadow });

const offers = useOffersStore();
const route = useRouteStore();
let map, markers, zones, routeLayer, arrival;

/** Red pin marking the selected offer (the route's arrival). */
const ARRIVAL_ICON = L.divIcon({
  className: "arrival-marker",
  html: '<svg width="28" height="40" viewBox="0 0 28 40" aria-hidden="true"><path d="M14 0C6.3 0 0 6.3 0 14c0 10.5 14 26 14 26s14-15.5 14-26C28 6.3 21.7 0 14 0z" fill="#dc2626" stroke="#7f1d1d" stroke-width="1.5"/><circle cx="14" cy="14" r="5" fill="#fff"/></svg>',
  iconSize: [28, 40],
  iconAnchor: [14, 40],
});

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const popup = (o) => `<b>${esc(o.poste)}</b><br>${esc(o.entite)}<br>${esc(o.commune)} · ${esc(o.contrat)}<br>${safeUrl(o.lien) ? `<a href="${esc(o.lien)}" target="_blank" rel="noopener">${esc(t("map-popup-ad"))}</a>` : ""}`;

function publishBounds() {
  const b = map.getBounds();
  offers.setBounds([[b.getSouth(), b.getWest()], [b.getNorth(), b.getEast()]]);
}

function drawMarkers() {
  markers.clearLayers();
  offers.filtered.forEach((o) => L.marker([o.lat, o.lon]).bindPopup(popup(o)).addTo(markers));
}

/** The chosen isochrones, under the markers. */
function drawZones() {
  zones.clearLayers();
  ISOCHRONES.filter((iso) => offers.isochrones.includes(iso.label)).forEach((iso) =>
    L.geoJSON(iso.geometry, { interactive: false, style: { color: iso.color, weight: 2, fillOpacity: 0.12, className: "isochrone" } }).addTo(zones));
}

function drawRoute() {
  routeLayer?.remove();
  arrival?.remove();
  routeLayer = arrival = null;
  const offer = offers.offers.find((o) => o.id === route.offerId);
  if (offer) arrival = L.marker([offer.lat, offer.lon], { icon: ARRIVAL_ICON, zIndexOffset: 1000, title: offer.poste }).addTo(map);
  if (route.status === "ready") {
    routeLayer = L.featureGroup(route.routes.map((r) =>
      L.geoJSON(r.geometry, { style: { color: ROUTE_COLORS[r.mode], weight: 5, opacity: 0.75 } }))).addTo(map);
    map.fitBounds(routeLayer.getBounds(), { padding: [30, 30] });
  } else if (route.status === "failed" && offer) {
    map.setView([offer.lat, offer.lon], 13);
  }
}

onMounted(() => {
  map = L.map("map").setView([43.5, -1.3], 9);
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: "© contributeurs OpenStreetMap" }).addTo(map);
  L.circleMarker(ORX, { radius: 8, color: "#c0392b", fillOpacity: 0.9 }).addTo(map).bindTooltip(t("home-tooltip"));
  zones = L.layerGroup().addTo(map);
  markers = L.layerGroup().addTo(map);
  drawZones();
  drawMarkers();
  map.on("moveend", publishBounds);
  publishBounds();
});
onBeforeUnmount(() => map?.remove());

watch(() => offers.filtered, drawMarkers);
watch(() => offers.isochrones, drawZones);
watch(() => [route.status, route.offerId], drawRoute);
</script>

<template>
  <div id="map" class="h-[55vh] md:h-full" role="region" :aria-label="t('map-label')" />
</template>

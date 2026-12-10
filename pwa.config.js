/** Web app manifest: lets phones install the site as an app. Paths are relative to the GitHub Pages base. */

export const manifest = {
  id: "./",
  start_url: "./",
  scope: "./",
  name: "Offres informatique autour d'Orx",
  short_name: "Offres IT",
  description: "Offres d'emploi informatique proches d'Orx, de Lasseube et de Bordeaux, sur une carte.",
  lang: "fr",
  display: "standalone",
  background_color: "#ffffff",
  theme_color: "#059669",
  icons: [
    { src: "icons/icon-192.png", sizes: "192x192", type: "image/png" },
    { src: "icons/icon-512.png", sizes: "512x512", type: "image/png" },
    { src: "icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
  ],
};

/**
 * Service worker caches. The app shell, the offers and the isochrones are bundled, so they are precached.
 * Map tiles are cached on first view, so the map stays usable offline where the user has looked.
 */
export const workbox = {
  globPatterns: ["**/*.{js,css,html,svg,png,json,webmanifest}"],
  cleanupOutdatedCaches: true,
  runtimeCaching: [{
    urlPattern: /^https:\/\/[abc]\.tile\.openstreetmap\.org\//,
    handler: "CacheFirst",
    options: { cacheName: "osm-tiles", expiration: { maxEntries: 500, maxAgeSeconds: 30 * 24 * 3600 }, cacheableResponse: { statuses: [0, 200] } },
  }],
};

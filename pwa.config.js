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
  theme_color: "#1d4ed8",
  icons: [
    { src: "icons/icon-192.png", sizes: "192x192", type: "image/png" },
    { src: "icons/icon-512.png", sizes: "512x512", type: "image/png" },
    { src: "icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
  ],
};

import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "AgriTerre",
    short_name: "AgriTerre",
    description: "Comprendre l'agriculture, apprendre de la terre, construire demain.",
    start_url: "/",
    display: "standalone",
    background_color: "#FAF9F4",
    theme_color: "#294B35",
    lang: "fr",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/icon.svg", sizes: "any", type: "image/svg+xml" },
    ],
  };
}

import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "REAL LIFE RPG",
    short_name: "Life RPG",
    id: "/",
    start_url: "/buka.html",
    display: "standalone",
    orientation: "portrait",
    background_color: "#0a1020",
    theme_color: "#0a1020",
    icons: [
      { src: "/art/ikon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/art/ikon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}

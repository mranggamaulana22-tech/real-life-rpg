import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "REAL LIFE RPG",
    short_name: "Life RPG",
    start_url: "/buka.html",
    display: "standalone",
    orientation: "portrait",
    background_color: "#0a1020",
    theme_color: "#0a1020",
    icons: [
      // "any": sudah dibulatkan, dipakai layar pembuka. "maskable": penuh, dipotong oleh HP untuk ikon.
      { src: "/art/ikon-bulat-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/art/ikon-bulat-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/art/ikon-192.png", sizes: "192x192", type: "image/png", purpose: "maskable" },
      { src: "/art/ikon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}

import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "NYX",
    short_name: "NYX",
    description: "Real-time nightlife radar. Where should I go right now?",
    start_url: "/",
    display: "standalone",
    background_color: "#120614",
    theme_color: "#120614",
    icons: [
      {
        src: "/icon?size=192",
        sizes: "192x192",
        type: "image/png"
      },
      {
        src: "/icon?size=512",
        sizes: "512x512",
        type: "image/png"
      },
      {
        src: "/apple-icon",
        sizes: "180x180",
        type: "image/png"
      }
    ]
  };
}

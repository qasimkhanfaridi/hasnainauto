import { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Hasnain Auto Decoration & Accessories",
    short_name: "Hasnain Auto",
    description:
      "Hasnain Auto Decoration, Saddar Rawalpindi — waterproof car top covers, copper LED headlights, OEM airpress, laser-cut dashboard mats, 5D/TPE floor mats & custom seat covers.",
    start_url: "/",
    display: "standalone",
    background_color: "#0b0f19",
    theme_color: "#dc2626",
    icons: [
      {
        src: "/icon-48x48.png",
        sizes: "48x48",
        type: "image/png",
      },
      {
        src: "/icon-96x96.png",
        sizes: "96x96",
        type: "image/png",
      },
      {
        src: "/icon-192x192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}

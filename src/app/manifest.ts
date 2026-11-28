import { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Hasnain Auto Decoration & Accessories",
    short_name: "Hasnain Auto",
    description: "Premium car accessories, LED headlights, custom leather seat covers & 7D floor mats in Saddar Rawalpindi.",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#dc2626",
    icons: [
      {
        src: "/favicon.ico",
        sizes: "any",
        type: "image/x-icon",
      },
    ],
  };
}

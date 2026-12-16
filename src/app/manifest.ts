import type { MetadataRoute } from "next";
import { BRAND } from "@/lib/config";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: BRAND.name, short_name: "One Agenda", description: "Property care management in Nairobi.",
    start_url: "/", display: "standalone", background_color: "#FFFFFF", theme_color: "#101F42", lang: "en-KE",
    icons: [{ src: "/icon.png", sizes: "any", type: "image/png" }, { src: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
  };
}

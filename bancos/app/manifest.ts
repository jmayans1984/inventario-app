import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return { name: "Bancos", short_name: "Bancos", start_url: "/", display: "standalone", background_color: "#0f172a", theme_color: "#0f172a", icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }] };
}

import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "RFOFOS 2026",
    short_name: "RFOFOS",
    description:
      "Consulta pediátrica fiel ao PDF público RFOFOS 2026, com busca e acesso offline.",
    start_url: "/",
    display: "standalone",
    background_color: "#f4efe2",
    theme_color: "#8f4f42",
    lang: "pt-BR",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "maskable",
      },
    ],
  };
}

import type { MetadataRoute } from "next";
import { LINES } from "@/lib/ent/lines";

const BASE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://kazteen.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "/test", "/navigator", "/calculator", "/mentor", "/schools", "/privacy"];
  return [
    ...pages.map((p) => ({ url: `${BASE}${p}`, changeFrequency: "weekly" as const, priority: p === "" ? 1 : 0.8 })),
    ...LINES.map((l) => ({ url: `${BASE}/navigator/${l.id}`, changeFrequency: "monthly" as const, priority: 0.7 })),
  ];
}

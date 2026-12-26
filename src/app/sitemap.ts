import type { MetadataRoute } from "next";
import { brands } from "@/data/brands";
import { collections } from "@/data/collections";
import { watches } from "@/data/watches";
import { storeConfig } from "@/config/store";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = storeConfig.siteUrl;

  const staticRoutes: Array<{ path: string; priority: number }> = [
    { path: "/", priority: 1 },
    { path: "/watches", priority: 0.9 },
    { path: "/collections", priority: 0.8 },
    { path: "/brands", priority: 0.8 },
    { path: "/about", priority: 0.6 },
    { path: "/contact", priority: 0.6 },
  ];

  return [
    ...staticRoutes.map((route) => ({
      url: `${base}${route.path}`,
      changeFrequency: "monthly" as const,
      priority: route.priority,
    })),
    ...collections.map((collection) => ({
      url: `${base}/collections/${collection.slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    ...brands.map((brand) => ({
      url: `${base}/brands/${brand.slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    ...watches.map((watch) => ({
      url: `${base}/watches/${watch.slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];
}

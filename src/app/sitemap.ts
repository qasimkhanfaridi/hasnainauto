import { MetadataRoute } from "next";
import { BUSINESS_CONFIG } from "@/config/business";
import { ACTIVE_PRODUCTS_DATA, ACTIVE_CATEGORIES_DATA } from "@/data/products";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = BUSINESS_CONFIG.meta.siteUrl;

  const staticRoutes = [
    { path: "", priority: 1.0, changeFrequency: "daily" as const },
    { path: "/shop", priority: 0.9, changeFrequency: "daily" as const },
    { path: "/shop-by-car", priority: 0.85, changeFrequency: "weekly" as const },
    { path: "/categories", priority: 0.85, changeFrequency: "weekly" as const },
    { path: "/contact", priority: 0.8, changeFrequency: "monthly" as const },
  ].map((route) => ({
    url: `${baseUrl}${route.path}`,
    lastModified: new Date(),
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));

  const categoryRoutes = ACTIVE_CATEGORIES_DATA.map((c) => ({
    url: `${baseUrl}/shop?category=${c.id}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: 0.85,
  }));

  const productRoutes = ACTIVE_PRODUCTS_DATA.map((p) => ({
    url: `${baseUrl}/product/${p.slug}`,
    lastModified: new Date(),
    changeFrequency: "daily" as const,
    priority: 0.9,
  }));

  return [...staticRoutes, ...categoryRoutes, ...productRoutes];
}

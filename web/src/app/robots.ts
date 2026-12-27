import type { MetadataRoute } from "next";
import { getStore } from "@/lib/catalog";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const { website } = await getStore();
  return { rules: { userAgent: "*", allow: "/", disallow: "/api/" }, sitemap: `${website}/sitemap.xml` };
}

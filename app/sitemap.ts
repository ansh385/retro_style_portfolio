import { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXTAUTH_URL ?? "https://example.com";
  return [
    { url: `${base}/`, lastModified: new Date() },
    { url: `${base}/login`, lastModified: new Date() },
  ];
}

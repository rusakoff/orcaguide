import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/shared";
import { getPageModifiedAt, source } from "@/lib/source";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = source.getPages();
  const buildDate = new Date();
  const legalPageDate = new Date("2026-07-25T00:00:00.000Z");
  const latestPageDate = pages.reduce<Date | undefined>((latest, page) => {
    const modified = getPageModifiedAt(page, buildDate);
    if (!modified || (latest && modified <= latest)) return latest;
    return modified;
  }, undefined);

  return [
    {
      url: siteUrl,
      lastModified: latestPageDate,
    },
    {
      url: `${siteUrl}/privacy`,
      lastModified: legalPageDate,
    },
    {
      url: `${siteUrl}/terms`,
      lastModified: legalPageDate,
    },
    ...pages.map((page) => ({
      url: new URL(page.url, siteUrl).toString(),
      lastModified: getPageModifiedAt(page, buildDate),
    })),
  ];
}

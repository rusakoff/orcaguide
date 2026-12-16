import type { MetadataRoute } from "next";
import { blogPosts } from "@/lib/blog";
import { blogRoute, siteUrl } from "@/lib/shared";
import { getPageModifiedAt, source } from "@/lib/source";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = source.getPages();
  const legalPageDate = new Date("2026-07-25T00:00:00.000Z");
  const latestBlogPost = blogPosts[0];
  const latestBlogDate = latestBlogPost
    ? new Date(latestBlogPost.data.publishedAt)
    : undefined;

  return [
    {
      url: siteUrl,
      lastModified: latestBlogDate,
    },
    {
      url: new URL(blogRoute, siteUrl).toString(),
      lastModified: latestBlogDate,
    },
    ...blogPosts.map((post) => ({
      url: new URL(post.url, siteUrl).toString(),
      lastModified: new Date(post.data.publishedAt),
    })),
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
      lastModified: getPageModifiedAt(page),
    })),
  ];
}

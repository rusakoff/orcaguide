import { blog } from "collections/server";
import { loader } from "fumadocs-core/source";
import { toFumadocsSource } from "fumadocs-mdx/runtime/server";
import { blogRoute } from "./shared";

const blogSource = loader({
  baseUrl: blogRoute,
  source: toFumadocsSource(blog, []),
});

export const blogPosts = blogSource
  .getPages()
  .filter((page) => !page.data.draft)
  .sort(
    (a, b) =>
      b.data.publishedAt.localeCompare(a.data.publishedAt) ||
      a.url.localeCompare(b.url),
  );

export function getBlogPost(slug: string) {
  return blogPosts.find((post) => post.slugs[0] === slug);
}

const blogDateFormatter = new Intl.DateTimeFormat("ru-RU", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

export function formatBlogDate(date: string) {
  return blogDateFormatter.format(new Date(date));
}

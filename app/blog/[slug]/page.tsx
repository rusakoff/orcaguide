import { DocsBody } from "fumadocs-ui/layouts/docs/page";
import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getMDXComponents } from "@/components/mdx";
import { StructuredData } from "@/components/structured-data";
import { blogPosts, formatBlogDate, getBlogPost } from "@/lib/blog";
import { organizationJsonLd } from "@/lib/seo";
import { blogRoute, editorialName, editorialUrl, siteUrl } from "@/lib/shared";
import { source } from "@/lib/source";
import styles from "../blog.module.css";

export function generateStaticParams() {
  const docs = new Set(source.getPages().map((page) => page.url));
  for (const post of blogPosts) {
    for (const url of post.data.examplesFor) {
      if (!docs.has(url))
        throw new Error(`${post.url}: неизвестный адрес examplesFor ${url}`);
    }
  }
  return blogPosts.map((post) => ({ slug: post.slugs[0] }));
}

export async function generateMetadata({
  params,
}: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const post = getBlogPost(slug);
  if (!post) notFound();

  const { title, description, publishedAt } = post.data;

  return {
    title,
    description,
    alternates: { canonical: post.url },
    openGraph: {
      type: "article",
      title,
      description,
      url: post.url,
      publishedTime: new Date(publishedAt).toISOString(),
    },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function BlogPostPage({
  params,
}: PageProps<"/blog/[slug]">) {
  const { slug } = await params;
  const post = getBlogPost(slug);
  if (!post) notFound();

  const { body: MDX, title, description, publishedAt, rubric } = post.data;
  const url = new URL(post.url, siteUrl).toString();

  return (
    <main className={`guide-shell ${styles.articleShell}`}>
      <StructuredData
        data={[
          organizationJsonLd,
          {
            "@type": "BreadcrumbList",
            itemListElement: [
              {
                "@type": "ListItem",
                position: 1,
                name: "Главная",
                item: siteUrl,
              },
              {
                "@type": "ListItem",
                position: 2,
                name: "Блог",
                item: siteUrl + blogRoute,
              },
              { "@type": "ListItem", position: 3, name: title, item: url },
            ],
          },
          {
            "@type": "BlogPosting",
            "@id": `${url}#article`,
            headline: title,
            description,
            url,
            mainEntityOfPage: url,
            inLanguage: "ru-RU",
            datePublished: publishedAt,
            articleSection: rubric,
            author: { "@id": organizationJsonLd["@id"] },
            publisher: { "@id": organizationJsonLd["@id"] },
          },
        ]}
      />
      <Link href={blogRoute} className="guide-text-link">
        <ArrowLeft aria-hidden="true" size={18} strokeWidth={1.5} />
        Все статьи
      </Link>
      <article>
        <header className={styles.articleHeader}>
          <div className={styles.articleMeta}>
            <span className={styles.rubric}>{rubric}</span>
            <time dateTime={publishedAt}>{formatBlogDate(publishedAt)}</time>
          </div>
          <h1 className="guide-title">{title}</h1>
          <p>{description}</p>
          <Link href={editorialUrl}>{editorialName}</Link>
        </header>
        <DocsBody className="guide-reading">
          <MDX components={getMDXComponents()} />
        </DocsBody>
      </article>
    </main>
  );
}

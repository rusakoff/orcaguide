import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { blogPosts, formatBlogDate } from "@/lib/blog";
import { blogRoute } from "@/lib/shared";
import styles from "./blog.module.css";

const description =
  "Разбираем реальные задачи с ИИ-агентами, от первого запроса до проверки изменений.";

export const metadata: Metadata = {
  title: "Блог о работе с ИИ-агентами, Git и Codex",
  description,
  alternates: { canonical: blogRoute },
  openGraph: {
    type: "website",
    title: "Блог Orca Guide о работе с ИИ-агентами, Git и Codex",
    description,
    url: blogRoute,
  },
  twitter: {
    card: "summary_large_image",
    title: "Блог Orca Guide о работе с ИИ-агентами, Git и Codex",
    description,
  },
};

export default function BlogPage() {
  return (
    <main className={`guide-shell ${styles.index}`}>
      <header className={styles.masthead}>
        <h1 className="guide-title">Блог</h1>
        <p>{description}</p>
      </header>
      <ul className={styles.posts}>
        {blogPosts.map((post, index) => {
          const titleId = `post-${post.slugs[0]}`;

          return (
            <li key={post.url}>
              <Link
                href={post.url}
                className={styles.postLink}
                aria-labelledby={titleId}
              >
                <div className={styles.postMeta}>
                  {index === 0 && (
                    <span className={styles.latest}>Свежая статья</span>
                  )}
                  <time dateTime={post.data.publishedAt}>
                    {formatBlogDate(post.data.publishedAt)}
                  </time>
                  <span className={styles.rubric}>{post.data.rubric}</span>
                </div>
                <div className={styles.postSummary}>
                  <h2 id={titleId}>{post.data.title}</h2>
                  <p>{post.data.description}</p>
                </div>
                <ArrowRight aria-hidden="true" size={18} strokeWidth={1.5} />
              </Link>
            </li>
          );
        })}
      </ul>
    </main>
  );
}

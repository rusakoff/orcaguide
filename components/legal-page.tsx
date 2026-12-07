import type { ReactNode } from "react";

export function LegalPage({
  eyebrow,
  title,
  summary,
  updatedAt,
  children,
}: {
  eyebrow: string;
  title: string;
  summary: string;
  updatedAt: string;
  children: ReactNode;
}) {
  return (
    <main className="guide-shell legal-shell">
      <header className="legal-hero">
        <p className="guide-label">{eyebrow}</p>
        <h1 className="guide-title">{title}</h1>
        <p className="legal-summary">{summary}</p>
        <time dateTime="2026-07-25">Обновлено {updatedAt}</time>
      </header>

      <article className="guide-reading legal-copy">{children}</article>
    </main>
  );
}

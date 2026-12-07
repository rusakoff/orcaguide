import Link from "next/link";
import { blogRoute, docsRoute, repositoryUrl } from "@/lib/shared";

export function SiteHeader({ blogSection = false }: { blogSection?: boolean }) {
  return (
    <header className="home-header">
      <Link className="home-brand" href="/" aria-label="Главная Orca Guide">
        ORCA GUIDE
      </Link>
      <nav aria-label="Основная навигация">
        <Link href={docsRoute}>Документация</Link>
        <Link
          href={blogRoute}
          aria-current={blogSection ? "location" : undefined}
        >
          Блог
        </Link>
        <Link href="/docs/updates">Обновления</Link>
        <Link href="/docs/community/about">О проекте</Link>
        <a href={repositoryUrl}>GitHub</a>
      </nav>
    </header>
  );
}

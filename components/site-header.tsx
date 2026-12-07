"use client";

import {
  FullSearchTrigger,
  SearchTrigger,
} from "fumadocs-ui/layouts/shared/slots/search-trigger";
import { ArrowUpRight, Menu } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef } from "react";
import { blogRoute, docsRoute, repositoryUrl } from "@/lib/shared";

const navigation = [
  { href: "/", label: "Главная" },
  { href: docsRoute, label: "Документация" },
  { href: blogRoute, label: "Блог" },
  { href: "/docs/updates", label: "Обновления" },
  { href: "/docs/community/about", label: "О проекте" },
];

function HeaderLinks({
  pathname,
  onNavigate,
}: {
  pathname: string;
  onNavigate?: () => void;
}) {
  const activeSection = [...navigation]
    .reverse()
    .find(({ href }) => pathname === href || pathname.startsWith(`${href}/`));

  return (
    <>
      {navigation.map(({ href, label }) => (
        <Link
          key={href}
          href={href}
          aria-current={
            pathname === href
              ? "page"
              : activeSection?.href === href
                ? "location"
                : undefined
          }
          onNavigate={onNavigate}
        >
          {label}
        </Link>
      ))}
    </>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const menu = useRef<HTMLDetailsElement>(null);

  function closeMenu() {
    if (menu.current) menu.current.open = false;
  }

  return (
    <header className="guide-header">
      <div className="guide-header-inner">
        <Link
          className="guide-brand"
          href="/"
          aria-label="Orca Guide, главная"
          onNavigate={closeMenu}
        >
          <Image src="/logo.svg" alt="" width={28} height={28} />
          Orca Guide
        </Link>
        <nav className="guide-nav" aria-label="Основная навигация">
          <HeaderLinks pathname={pathname} />
        </nav>
        <div className="guide-header-actions">
          <FullSearchTrigger className="guide-search-full" />
          <SearchTrigger className="guide-search-mobile" />
          <a className="guide-repository" href={repositoryUrl}>
            GitHub
            <ArrowUpRight size={16} aria-hidden="true" />
          </a>
          <details className="guide-menu" ref={menu}>
            <summary aria-label="Меню сайта">
              <Menu size={20} aria-hidden="true" />
            </summary>
            <nav className="guide-nav" aria-label="Основная навигация">
              <HeaderLinks pathname={pathname} onNavigate={closeMenu} />
              <a href={repositoryUrl}>
                GitHub <ArrowUpRight size={16} aria-hidden="true" />
              </a>
            </nav>
          </details>
        </div>
      </div>
    </header>
  );
}

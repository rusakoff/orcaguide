import { ArrowUpRight } from "lucide-react";
import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="guide-footer">
      <div className="guide-shell guide-footer-inner">
        <Link className="guide-footer-brand" href="/">
          Orca Guide
        </Link>
        <nav aria-label="Информация о сайте">
          <Link href="/privacy">Конфиденциальность</Link>
          <Link href="/terms">Условия использования</Link>
          <a href="https://github.com/stablyai/orca">
            Официальный проект Orca
            <ArrowUpRight size={16} aria-hidden="true" />
          </a>
        </nav>
      </div>
    </footer>
  );
}

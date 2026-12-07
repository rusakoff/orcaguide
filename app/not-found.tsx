import { ArrowRight } from "lucide-react";
import Link from "next/link";

export default function NotFound() {
  return (
    <main className="guide-shell py-16 sm:py-24">
      <p className="guide-label mb-4">Ошибка 404</p>
      <h1 className="guide-title mb-4">Страница не найдена</h1>
      <p className="guide-reading mb-6">
        Проверьте адрес или найдите нужный материал в документации.
      </p>
      <Link className="guide-button guide-button-primary" href="/docs">
        Документация <ArrowRight size={18} aria-hidden="true" />
      </Link>
    </main>
  );
}

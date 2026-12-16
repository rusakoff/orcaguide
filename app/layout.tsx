import { RootProvider } from "fumadocs-ui/provider/next";
import type { Metadata } from "next";
import { AnalyticsConsent } from "@/components/analytics-consent";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import {
  appName,
  editorialName,
  editorialUrl,
  siteDescription,
  siteUrl,
} from "@/lib/shared";
import "./global.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `Orca ADE на русском языке · ${appName}`,
    template: `%s · ${appName}`,
  },
  description: siteDescription,
  alternates: {
    canonical: "/",
  },
  authors: [{ name: editorialName, url: editorialUrl }],
  creator: editorialName,
  publisher: appName,
  category: "software documentation",
  icons: { icon: "/logo.svg" },
  openGraph: {
    type: "website",
    locale: "ru_RU",
    siteName: appName,
    url: "/",
    title: appName,
    description: siteDescription,
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "Orca Guide, документация Orca ADE на русском языке",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: appName,
    description: siteDescription,
    images: ["/opengraph-image"],
  },
};

export default function Layout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ru">
      <body className="flex flex-col min-h-screen">
        <RootProvider
          theme={{ enabled: false }}
          i18n={{
            locale: "ru",
            translations: {
              "Search(search trigger)": "Поиск",
              "Search(search dialog)": "Поиск по документации",
              "Open Search(search trigger)(aria-label)": "Открыть поиск",
              "Close Search(search dialog)(aria-label)": "Закрыть поиск",
              "No results found(search dialog)": "Ничего не найдено",
              "On this page(table of contents)": "На этой странице",
              "No Headings(table of contents)": "Нет заголовков",
              "Open Sidebar(aria-label)": "Открыть разделы документации",
              "Close Sidebar(aria-label)": "Закрыть разделы документации",
              "Open Sidebar(sidebar)(aria-label)":
                "Открыть разделы документации",
              "Close Sidebar(sidebar)(aria-label)":
                "Закрыть разделы документации",
              "Copy Markdown(page actions)": "Копировать Markdown",
              "Open(page actions)": "Открыть",
              "View as Markdown(page actions)": "Показать Markdown",
              "Open in GitHub(page actions)": "Открыть в GitHub",
              "Previous Page(pagination)": "Предыдущая страница",
              "Next Page(pagination)": "Следующая страница",
              "Copy Text(code block)(aria-label)": "Копировать код",
              "Copied Text(code block)(aria-label)": "Код скопирован",
            },
          }}
          search={{
            links: [
              ["Установка Orca", "/docs/reference/install"],
              ["Первая сессия", "/docs/reference/first-session"],
              ["Рабочие деревья Git", "/docs/model/worktrees"],
            ],
          }}
        >
          <SiteHeader />
          {children}
          <SiteFooter />
          <AnalyticsConsent />
        </RootProvider>
      </body>
    </html>
  );
}

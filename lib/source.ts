import { docs } from "collections/server";
import { loader } from "fumadocs-core/source";
import { lucideIconsPlugin } from "fumadocs-core/source/lucide-icons";
import { docsContentRoute, docsImageRoute, docsRoute, siteUrl } from "./shared";

// See https://fumadocs.dev/docs/headless/source-api for more info
export const source = loader({
  baseUrl: docsRoute,
  source: docs.toFumadocsSource(),
  plugins: [lucideIconsPlugin()],
});

export function getPageModifiedAt(page: (typeof source)["$inferPage"]) {
  const date = page.data.updatedAt ?? page.data.verifiedAt;
  return date ? new Date(date) : undefined;
}

export function getPageImageUrl(page: (typeof source)["$inferPage"]) {
  const segments = [...page.slugs, "image.png"];

  return {
    segments,
    url:
      "/" +
      [page.locale, ...docsImageRoute.split("/"), ...segments]
        .filter(Boolean)
        .join("/"),
  };
}

export function getPageMarkdownUrl(page: (typeof source)["$inferPage"]) {
  const segments = [...page.slugs, "content.md"];

  return {
    segments,
    url:
      "/" +
      [page.locale, ...docsContentRoute.split("/"), ...segments]
        .filter(Boolean)
        .join("/"),
  };
}

export function getOfficialSourceUrl(page: (typeof source)["$inferPage"]) {
  if (page.data.source) return page.data.source;

  const [section, ...rest] = page.slugs;

  if (!section) return null;
  if (section === "chto-takoe-orca") return "https://orca.dev/docs";
  if (section === "community") return null;
  if (section === "reference") {
    return `https://orca.dev/docs/${rest.join("/")}`;
  }

  return `https://orca.dev/docs/${[section, ...rest].join("/")}`;
}

export async function getLLMText(page: (typeof source)["$inferPage"]) {
  const processed = await page.data.getText("processed");

  const { title, description, verifiedAt } = page.data;
  const original = getOfficialSourceUrl(page);
  const details = [
    `Страница: ${siteUrl}${page.url}`,
    original && `Первоисточник: ${original}`,
    verifiedAt && `Дата сверки: ${verifiedAt}`,
    description,
  ]
    .filter(Boolean)
    .join("\n");
  return `# ${title}

${details}

${processed}`;
}

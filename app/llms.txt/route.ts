import { llms } from "fumadocs-core/source";
import { blogPosts } from "@/lib/blog";
import {
  editorialName,
  editorialPolicyUrl,
  editorialUrl,
  siteDescription,
  siteUrl,
} from "@/lib/shared";
import { source } from "@/lib/source";

export const revalidate = false;

export function GET() {
  const preamble = `# Orca Guide

> ${siteDescription}

- Сайт: ${siteUrl}
- Язык: русский
- Статус: независимый проект сообщества, не связанный с разработчиками Orca
- Ответственный редактор: ${editorialName}, ${editorialUrl}
- Редакционная политика и исправления: ${editorialPolicyUrl}
- Импортированные статьи содержат ссылку на официальный первоисточник

`;

  const docs = llms(source)
    .index()
    .replace(/^# .+/, "## Документация")
    .replaceAll("](/docs", `](${siteUrl}/docs`);
  const posts = blogPosts.map(
    ({ url, data }) =>
      `- [${data.title}](${siteUrl}${url}): ${data.description}`,
  );
  return new Response(
    [
      preamble.trimEnd(),
      docs,
      `## [Блог](${siteUrl}/blog)\n\n${posts.join("\n")}`,
    ].join("\n\n"),
  );
}

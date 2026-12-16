# Repository Guidelines

## Project Structure & Module Organization

This is a Next.js 16 documentation site built with Fumadocs and TypeScript. Application routes live in `app/`; the landing page is `app/(home)/page.tsx` and documentation routes are under `app/docs/`. Shared UI and source configuration live in `components/`, `lib/`, and `source.config.ts`.

MDX content is the primary product. The introductory page lives at `content/docs/chto-takoe-orca.mdx`. Russian reference pages live under `content/docs/` in `agents`, `bots`, `browser`, `cli`, `editing`, `model`, `recipes`, `reference`, and `review`. Release coverage lives in `updates`. There is no separate `content/docs/original/` directory. Each section's navigation order lives in its adjacent `meta.json`.

Fetch official snapshots with `scripts/import-orca-docs.mjs` and use them to review the Russian articles. Keep community guides in `content/docs/community/`. Global styling is in `app/global.css`; static files, if added, belong in `public/`.

## Build, Test, and Development Commands

- `npm run dev` — start the local Next.js server.
- `npm run build` — create a production build; run this before handing off route or MDX changes.
- `npm run start` — serve a completed production build.
- `npm run types:check` — generate Fumadocs types and run TypeScript checks.
- `npm run lint` — check formatting and style with Biome.
- `npm run format` — apply Biome formatting to the repository.
- `npm run import:orca` — fetch a stable Orca documentation snapshot into `.orca-upstream/` for editorial review.
- `npm run seo:check` — check the running production build at `http://localhost:3000`. Pass another origin after `--` to check a deployment.

There is no automated test suite yet. For content or routing changes, run `npm run types:check` and `npm run build`, then check the affected page at `http://localhost:3000/docs/...`.

## Coding Style & Naming Conventions

Use TypeScript and React function components. Follow Biome's configured formatting (`biome.json`): do not hand-format around its output. Name React components in `PascalCase`; use `camelCase` for variables and functions. Use lowercase, hyphen-separated MDX filenames such as `first-session.mdx`, and keep frontmatter titles clear and user-facing. Preserve source links and translation-status notices on imported or translated articles.

## Content Import and Configuration

The importer writes source snapshots under `.orca-upstream/`. Update the published Russian articles in `content/docs/` after comparing them with a snapshot. Add the source URL and verification date using `source` and `verifiedAt` in frontmatter.

Add new articles to the appropriate `meta.json` and preserve existing public URLs. Keep secrets out of MDX, source files, and commits.

## Подготовка статей

При написании или содержательной редактуре статьи прочитай локальные скиллы [`$seo`](.agents/skills/seo/SKILL.md) и [`$humanizer`](.agents/skills/humanizer/SKILL.md). Если агент не видит их по имени, открой оба `SKILL.md` напрямую. Начни с SEO-брифа, после проверки фактов примени Humanizer, затем повторно сверь SEO и содержание. В отчёте назови результаты обоих этапов.

Для выпусков блога используй [контент-план](BLOG-CONTENT-PLAN.md) и [редакционную политику](content/docs/community/editorial-policy.mdx). SEO и редактура входят в подготовку статьи. По просьбе написать выпуск подготовь, проверь и опубликуй его. Сохраняй статью с `draft: true`, только если пользователь просит черновик.

Если выпуск показывает приём из справочника на реальном примере, укажи подходящие страницы в `examplesFor` по [инструкции](README.md#связи-и-проверка-публикации). Для документации различай дату содержательной правки `updatedAt` и дату сверки с источником `verifiedAt`. Не меняй их при пересборке или правке оформления.

После изменений маршрутов, метаданных или публикации проверь production-сборку командой `npm run seo:check`. В отчёте различай доступность страницы, индексацию, показы и цитирование. Для последних трёх указывай источник наблюдения.

## Commit & Pull Request Guidelines

Git history currently contains only `Initial commit`, so no repository-specific convention exists. Use short, imperative commit subjects, for example `Add Russian install guide` or `Fix external documentation images`. Pull requests should describe the user-visible change, list verification commands, link related issues when available, and include screenshots for visual layout changes.

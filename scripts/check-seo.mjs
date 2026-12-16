import assert from "node:assert/strict";
import { parse } from "parse5";

const origin = process.argv[2] ?? "http://localhost:3000";
const canonicalOrigin = "https://orcaguide.ru";

async function read(path, headers) {
  const response = await fetch(new URL(path, origin), {
    headers,
    redirect: "manual",
    signal: AbortSignal.timeout(20000),
  });
  assert.equal(response.status, 200, `${path} HTTP ${response.status}`);
  assert.doesNotMatch(
    response.headers.get("x-robots-tag") ?? "",
    /noindex/i,
    path,
  );
  return response.text();
}

const sitemap = await read("/sitemap.xml");
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(
  ([, url]) => url,
);
assert.ok(urls.includes(`${canonicalOrigin}/docs`), "В sitemap нет /docs");
assert.equal(urls.length, new Set(urls).size, "В sitemap повторяются URL");
const index = await read("/llms.txt");
const corpus = await read("/llms-full.txt");
const articles = urls
  .filter((url) => /^\/(docs(?:\/|$)|blog\/)/.test(new URL(url).pathname))
  .sort();
const listed = [
  ...index.matchAll(
    /\]\((https:\/\/orcaguide\.ru\/(?:docs(?:\/[^)]*)?|blog\/[^)]+))\)/g,
  ),
].map(([, url]) => url);
const exported = [
  ...corpus.matchAll(/^Страница: (https:\/\/orcaguide\.ru\/\S+)$/gm),
].map(([, url]) => url);
assert.deepEqual(
  listed.sort(),
  articles,
  "Состав llms.txt расходится с sitemap",
);
assert.deepEqual(
  exported.sort(),
  articles,
  "Состав llms-full.txt расходится с sitemap",
);
const titles = new Set();
const descriptions = new Set();
const examples = new Set();

function attrs(tag) {
  return Object.fromEntries(tag.attrs.map(({ name, value }) => [name, value]));
}

function* elements(node) {
  if (node.tagName) yield node;
  for (const child of node.childNodes ?? []) yield* elements(child);
}

for (const url of urls) {
  const { pathname } = new URL(url);
  assert.equal(new URL(pathname, canonicalOrigin).href, new URL(url).href, url);
  const html = await read(pathname);
  const tags = [...elements(parse(html))];
  const select = (name) => tags.filter((tag) => tag.tagName === name);
  const meta = select("meta").map(attrs);
  const canonical = select("link")
    .map(attrs)
    .filter((link) => link.rel === "canonical");
  assert.deepEqual(
    canonical.map((link) => link.href),
    [url],
    `${pathname} canonical`,
  );
  assert.equal(select("h1").length, 1, `${pathname} H1`);
  const title = select("title")[0]?.childNodes[0]?.value;
  const description = meta.find((tag) => tag.name === "description")?.content;
  assert.ok(title && !titles.has(title), `${pathname} title`);
  assert.ok(
    description && !descriptions.has(description),
    `${pathname} description`,
  );
  titles.add(title);
  descriptions.add(description);
  for (const tag of meta) {
    if (/^(robots|googlebot|yandex)$/i.test(tag.name))
      assert.doesNotMatch(tag.content, /noindex|\bnone\b/i, pathname);
  }
  if (pathname.startsWith("/docs")) {
    for (const { href } of select("a").map(attrs)) {
      if (!href?.startsWith("/blog/")) continue;
      assert.ok(urls.includes(canonicalOrigin + href), `${pathname} → ${href}`);
      examples.add(href);
    }
  }
}

const article = "/docs/agents/codex";
const markdown = await read(article, { Accept: "text/markdown" });
assert.ok(
  markdown.includes(`Страница: ${canonicalOrigin}${article}`),
  "Markdown",
);
assert.equal(await read(`${article}.md`), markdown);
assert.match(
  await read(article, { Accept: "text/html,text/markdown;q=0.1" }),
  /<html\b/i,
);
console.log(
  `Проверено URL из sitemap — ${urls.length}. Статей блога со ссылками из справочника — ${examples.size}.`,
);

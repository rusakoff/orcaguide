import { blogPosts } from "./blog";
import {
  appName,
  editorialEmail,
  editorialName,
  editorialPolicyUrl,
  editorialUrl,
  logoUrl,
  repositoryUrl,
  siteDescription,
  siteUrl,
} from "./shared";
import { getOfficialSourceUrl, getPageModifiedAt, source } from "./source";

type Page = (typeof source)["$inferPage"];

export const organizationJsonLd = {
  "@type": "Organization",
  "@id": `${siteUrl}/#organization`,
  name: appName,
  url: siteUrl,
  description: siteDescription,
  logo: {
    "@type": "ImageObject",
    url: logoUrl,
    contentUrl: logoUrl,
    width: 512,
    height: 512,
  },
  email: editorialEmail,
  contactPoint: {
    "@type": "ContactPoint",
    contactType: "editorial support",
    email: editorialEmail,
    url: editorialUrl,
    availableLanguage: ["ru"],
  },
  sameAs: [repositoryUrl],
  publishingPrinciples: editorialPolicyUrl,
};

export const websiteJsonLd = {
  "@type": "WebSite",
  "@id": `${siteUrl}/#website`,
  url: siteUrl,
  name: appName,
  description: siteDescription,
  inLanguage: "ru-RU",
  publisher: {
    "@id": `${siteUrl}/#organization`,
  },
};

export function getRelatedPages(page: Page, limit = 3) {
  const pages = source.getPages();
  const currentIndex = pages.findIndex((other) => other.url === page.url);
  const related = pages
    .map((other, index) => ({
      other,
      sameSection: other.slugs[0] === page.slugs[0],
      distance: Math.abs(index - currentIndex),
    }))
    .filter(({ other }) => other.url !== page.url)
    .sort(
      (a, b) =>
        Number(b.sameSection) - Number(a.sameSection) ||
        a.distance - b.distance,
    )
    .map(({ other }) => other);
  const examples = blogPosts.filter((post) =>
    post.data.examplesFor.includes(page.url),
  );
  return [...examples.slice(0, 2), ...related].slice(0, limit);
}

export function getBreadcrumbJsonLd(page: Page) {
  const pages = source.getPages();
  const items = [
    {
      "@type": "ListItem",
      position: 1,
      name: "Главная",
      item: siteUrl,
    },
    {
      "@type": "ListItem",
      position: 2,
      name: "Документация",
      item: `${siteUrl}/docs`,
    },
  ];

  if (page.url !== "/docs") {
    const section = page.slugs[0];
    const sectionPage = pages.find(
      (candidate) =>
        candidate.url !== page.url &&
        candidate.slugs.length === 1 &&
        candidate.slugs[0] === section,
    );

    if (page.slugs.length > 1 && sectionPage) {
      items.push({
        "@type": "ListItem",
        position: items.length + 1,
        name: sectionPage.data.title,
        item: new URL(sectionPage.url, siteUrl).toString(),
      });
    }

    items.push({
      "@type": "ListItem",
      position: items.length + 1,
      name: page.data.title,
      item: new URL(page.url, siteUrl).toString(),
    });
  }

  return {
    "@type": "BreadcrumbList",
    itemListElement: items,
  };
}

export function getArticleJsonLd(page: Page) {
  const url = new URL(page.url, siteUrl).toString();
  const sourceUrl = getOfficialSourceUrl(page);
  const dateModified = getPageModifiedAt(page)?.toISOString();

  return {
    "@type": page.url === "/docs" ? "WebPage" : "TechArticle",
    "@id": `${url}#article`,
    headline: page.data.title,
    description: page.data.description,
    url,
    mainEntityOfPage: url,
    inLanguage: "ru-RU",
    dateModified,
    ...(sourceUrl ? { isBasedOn: sourceUrl } : {}),
    author: {
      "@type": "Organization",
      name: editorialName,
      url: editorialUrl,
    },
    publisher: {
      "@id": `${siteUrl}/#organization`,
    },
    image: new URL(
      `/og/docs/${[...page.slugs, "image.png"].join("/")}`,
      siteUrl,
    ).toString(),
  };
}

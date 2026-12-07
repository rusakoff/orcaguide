import type { BaseLayoutProps } from "fumadocs-ui/layouts/shared";
import { appName, blogRoute, docsRoute, gitConfig } from "./shared";

export function baseOptions(): BaseLayoutProps {
  return {
    nav: {
      title: appName,
    },
    themeSwitch: {
      enabled: false,
    },
    links: [
      {
        text: "Документация",
        url: docsRoute,
      },
      {
        text: "Блог",
        url: blogRoute,
      },
    ],
    githubUrl: `https://github.com/${gitConfig.user}/${gitConfig.repo}`,
  };
}

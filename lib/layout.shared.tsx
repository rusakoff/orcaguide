import type { BaseLayoutProps } from "fumadocs-ui/layouts/shared";
import { docsRoute } from "./shared";

export function baseOptions(): BaseLayoutProps {
  return {
    nav: {
      title: "Разделы документации",
      url: docsRoute,
    },
    themeSwitch: {
      enabled: false,
    },
    searchToggle: {
      enabled: false,
    },
  };
}

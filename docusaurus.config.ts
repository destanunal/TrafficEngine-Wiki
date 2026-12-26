import type { Config } from "@docusaurus/types";
import release from "./release.json";
const config: Config = {
  headTags: [
    {
      tagName: "style",
      attributes: {},
      innerHTML: ':root{--version:"v' + release.latestModVersion + '"}',
    },
  ],
  title: "Traffic Engine Wiki",
  tagline: "Roads, traffic lights, signs and city infrastructure in Minecraft",
  favicon: "logo.png",
  url: process.env.WIKI_URL || "https://destanunal.github.io",
  baseUrl: process.env.WIKI_BASE || "/TrafficEngine-Wiki/",
  organizationName: "destanunal",
  projectName: "TrafficEngine-Wiki",
  trailingSlash: true,
  onBrokenLinks: "throw",
  i18n: {
    defaultLocale: "en",
    locales: ["en", "tr", "de"],
    localeConfigs: {
      en: { label: "English" },
      tr: { label: "Türkçe" },
      de: { label: "Deutsch" },
    },
  },
  presets: [
    [
      "classic",
      {
        blog: false,
        docs: {
          sidebarPath: "./sidebars.ts",
          showLastUpdateTime: false,
        },
        theme: { customCss: "./src/css/site.css" },
        sitemap: { changefreq: "weekly", ignorePatterns: ["**/admin/**"] },
      },
    ],
  ],
  themeConfig: {
    image: "logo.png",
    colorMode: { defaultMode: "dark", respectPrefersColorScheme: false },
    navbar: {
      title: "Traffic Engine Wiki",
      logo: { alt: "Traffic Engine", src: "logo.png" },
      items: [
        {
          type: "html",
          position: "left",
          value: '<span class="version">v' + release.latestModVersion + "</span>",
        },
        { to: "/docs/intro/", position: "left", label: "Guides" },
        { to: "/docs/blocks/", position: "left", label: "Catalogue" },
        {
          href: "https://github.com/destanunal/TrafficEngine",
          label: "GitHub",
          className: "brandLink brandGitHub",
          position: "right",
        },
        {
          href: "https://discord.gg/sTH8jFeQMW",
          label: "Discord",
          className: "brandLink brandDiscord",
          position: "right",
        },
        { type: "localeDropdown", position: "right" },
      ],
    },
  },
};
export default config;

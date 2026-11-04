import type { MetadataRoute } from "next";
import { PUBLIC_ROUTES } from "@/content/site-pages";
import { getPublicSiteUrl } from "@/content/studio-location";
import { localizedPath } from "@/i18n/paths";
import {
  DEFAULT_LOCALE,
  LOCALES,
  LOCALE_BCP47,
  type Locale,
} from "@/i18n/types";

const SITE_URL = getPublicSiteUrl();

function routePriority(route: string): number {
  if (route === "/") return 1;
  if (route.startsWith("/legal/")) return 0.3;
  if (route === "/services") return 0.85;
  if (route.startsWith("/services/")) return 0.8;
  if (route === "/contact" || route === "/about") return 0.7;
  return 0.6;
}

function routeChangeFrequency(
  route: string,
): MetadataRoute.Sitemap[number]["changeFrequency"] {
  if (route.startsWith("/legal/")) return "yearly";
  if (route === "/") return "weekly";
  if (route.startsWith("/services")) return "weekly";
  return "monthly";
}

export default function sitemap(): MetadataRoute.Sitemap {
  return PUBLIC_ROUTES.flatMap((route) =>
    LOCALES.map((locale: Locale) => {
      const path = localizedPath(locale, route);
      const alternates = LOCALES.reduce<Record<string, string>>(
        (acc, code) => {
          acc[LOCALE_BCP47[code]] = `${SITE_URL}${localizedPath(code, route)}`;
          return acc;
        },
        {
          "x-default": `${SITE_URL}${localizedPath(DEFAULT_LOCALE, route)}`,
        },
      );
      return {
        url: `${SITE_URL}${path}`,
        lastModified: new Date("2026-11-04"),
        changeFrequency: routeChangeFrequency(route),
        priority: routePriority(route),
        alternates: { languages: alternates },
      } satisfies MetadataRoute.Sitemap[number];
    }),
  );
}

import { getPublicSiteUrl } from "@/content/studio-location";
import { localizedPath } from "@/i18n/paths";
import type { Locale } from "@/i18n/types";
import { JsonLdScript } from "./JsonLdScript";

export type BreadcrumbItem = Readonly<{
  name: string;
  /** Locale-agnostic pathname, e.g. `/services/wheel-painting`. Home = `/`. */
  pathname: string;
}>;

type BreadcrumbJsonLdProps = Readonly<{
  locale: Locale;
  items: ReadonlyArray<BreadcrumbItem>;
}>;

export function BreadcrumbJsonLd({ locale, items }: BreadcrumbJsonLdProps) {
  if (items.length === 0) return null;

  const siteUrl = getPublicSiteUrl();
  const data = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: `${siteUrl}${localizedPath(locale, item.pathname)}`,
    })),
  };

  return <JsonLdScript data={data} />;
}

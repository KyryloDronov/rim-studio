import { getPublicSiteUrl } from "@/content/studio-location";
import { SITE_BRAND_NAME } from "@/content/site-brand";
import { localizedPath } from "@/i18n/paths";
import { LOCALE_BCP47, type Locale } from "@/i18n/types";
import { JsonLdScript } from "./JsonLdScript";

type ServiceJsonLdProps = Readonly<{
  locale: Locale;
  /** Locale-agnostic service pathname. */
  pathname: string;
  name: string;
  description: string;
}>;

export function ServiceJsonLd({
  locale,
  pathname,
  name,
  description,
}: ServiceJsonLdProps) {
  const siteUrl = getPublicSiteUrl();
  const data = {
    "@context": "https://schema.org",
    "@type": "Service",
    name,
    description,
    url: `${siteUrl}${localizedPath(locale, pathname)}`,
    provider: {
      "@id": `${siteUrl}/#localbusiness`,
    },
    areaServed: {
      "@type": "City",
      name: "Warszawa",
    },
    brand: {
      "@type": "Brand",
      name: SITE_BRAND_NAME,
    },
    inLanguage: LOCALE_BCP47[locale],
  };

  return <JsonLdScript data={data} />;
}

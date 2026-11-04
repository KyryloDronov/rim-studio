import { getPublicSiteUrl } from "@/content/studio-location";
import { localizedPath } from "@/i18n/paths";
import { LOCALE_BCP47, type Locale } from "@/i18n/types";
import { JsonLdScript } from "./JsonLdScript";

type WebPageJsonLdProps = Readonly<{
  locale: Locale;
  pathname: string;
  name: string;
  description: string;
  /** Schema.org subtype, e.g. ContactPage / AboutPage / CollectionPage / WebPage. */
  type?: "ContactPage" | "AboutPage" | "CollectionPage" | "WebPage";
}>;

export function WebPageJsonLd({
  locale,
  pathname,
  name,
  description,
  type = "WebPage",
}: WebPageJsonLdProps) {
  const siteUrl = getPublicSiteUrl();
  const data = {
    "@context": "https://schema.org",
    "@type": type,
    name,
    description,
    url: `${siteUrl}${localizedPath(locale, pathname)}`,
    isPartOf: { "@id": `${siteUrl}/#website` },
    about: { "@id": `${siteUrl}/#localbusiness` },
    inLanguage: LOCALE_BCP47[locale],
  };

  return <JsonLdScript data={data} />;
}

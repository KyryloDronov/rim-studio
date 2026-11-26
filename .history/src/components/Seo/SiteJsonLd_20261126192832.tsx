import { LEGAL_ENTITY } from "@/content/legal-entity";
import {
  SITE_LOGO_IMAGE_PATH,
  SITE_OG_IMAGE_PATH,
} from "@/content/site-social-images";
import {
  getPublicSiteUrl,
  STUDIO_ADDRESS_LINE1,
  STUDIO_ADDRESS_LINE2,
  STUDIO_COORDINATES,
  STUDIO_EMAIL,
  STUDIO_PHONE_E164,
  STUDIO_SOCIAL,
} from "@/content/studio-location";
import { SITE_BRAND_NAME } from "@/content/site-brand";
import { LOCALE_BCP47, type Locale } from "@/i18n/types";
import { JsonLdScript } from "./JsonLdScript";

type SiteJsonLdProps = Readonly<{
  locale: Locale;
}>;

export function SiteJsonLd({ locale }: SiteJsonLdProps) {
  const siteUrl = getPublicSiteUrl();
  const postalCode = STUDIO_ADDRESS_LINE2.split(" ")[0] ?? "05-800";
  const locality = STUDIO_ADDRESS_LINE2.replace(/^\d{2}-\d{3}\s*/, "");
  const logoUrl = `${siteUrl}${SITE_LOGO_IMAGE_PATH}`;
  const imageUrl = `${siteUrl}${SITE_OG_IMAGE_PATH}`;
  const localBusinessId = `${siteUrl}/#localbusiness`;
  const organizationId = `${siteUrl}/#organization`;
  const websiteId = `${siteUrl}/#website`;

  /** Studio / map pin (Pruszków) — not the KRS seat. */
  const studioAddress = {
    "@type": "PostalAddress",
    streetAddress: STUDIO_ADDRESS_LINE1,
    addressLocality: locality,
    postalCode,
    addressCountry: "PL",
  };

  /** Registered office (Wolińska, Warszawa). */
  const legalAddress = {
    "@type": "PostalAddress",
    streetAddress: "ul. Wolińska 4",
    addressLocality: "Warszawa",
    postalCode: "03-699",
    addressCountry: "PL",
  };

  const localBusiness = {
    "@context": "https://schema.org",
    "@type": "AutoRepair",
    "@id": localBusinessId,
    name: SITE_BRAND_NAME,
    url: siteUrl,
    telephone: STUDIO_PHONE_E164,
    email: STUDIO_EMAIL,
    image: [imageUrl, logoUrl],
    logo: logoUrl,
    address: studioAddress,
    geo: {
      "@type": "GeoCoordinates",
      latitude: STUDIO_COORDINATES.lat,
      longitude: STUDIO_COORDINATES.lng,
    },
    areaServed: {
      "@type": "City",
      name: "Warszawa",
    },
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: [
          "Monday",
          "Tuesday",
          "Wednesday",
          "Thursday",
          "Friday",
        ],
        opens: "09:00",
        closes: "18:00",
      },
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: "Saturday",
        opens: "09:00",
        closes: "15:00",
      },
    ],
    priceRange: "$$",
    currenciesAccepted: "PLN",
    paymentAccepted: "Cash, Credit Card, Debit Card",
    parentOrganization: { "@id": organizationId },
    sameAs: [STUDIO_SOCIAL.instagram, STUDIO_SOCIAL.facebook],
    inLanguage: LOCALE_BCP47[locale],
  };

  const organization = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": organizationId,
    name: SITE_BRAND_NAME,
    legalName: LEGAL_ENTITY.companyName,
    url: siteUrl,
    email: STUDIO_EMAIL,
    telephone: STUDIO_PHONE_E164,
    vatID: LEGAL_ENTITY.vatUe,
    taxID: LEGAL_ENTITY.nip,
    logo: {
      "@type": "ImageObject",
      url: logoUrl,
    },
    image: imageUrl,
    address: legalAddress,
    sameAs: [STUDIO_SOCIAL.instagram, STUDIO_SOCIAL.facebook],
  };

  const webSite = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": websiteId,
    name: SITE_BRAND_NAME,
    url: siteUrl,
    inLanguage: ["pl-PL", "ru-RU"],
    publisher: { "@id": organizationId },
  };

  return (
    <>
      <JsonLdScript data={localBusiness} />
      <JsonLdScript data={organization} />
      <JsonLdScript data={webSite} />
    </>
  );
}

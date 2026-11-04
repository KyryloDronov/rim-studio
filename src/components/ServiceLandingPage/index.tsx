import { HomePageSections } from "@/components/HomePageSections";
import { ServiceHero } from "@/components/Hero/ServiceHero";
import { BreadcrumbJsonLd } from "@/components/Seo/BreadcrumbJsonLd";
import { ServiceJsonLd } from "@/components/Seo/ServiceJsonLd";
import { MENU_SERVICE_LINKS, type PageServiceKey } from "@/content/site-pages";
import { getDictionary } from "@/i18n/dictionaries";
import { getSeoCopy } from "@/i18n/seo";
import type { Locale } from "@/i18n/types";

type ServiceLandingPageProps = Readonly<{
  locale: Locale;
  pageKey: PageServiceKey;
}>;

/** Service landing — home hero + full home section stack with category tabs. */
export function ServiceLandingPage({
  locale,
  pageKey,
}: ServiceLandingPageProps) {
  const featuredTab =
    MENU_SERVICE_LINKS.find((item) => item.pageKey === pageKey)?.pricingTab ??
    "paint";
  const pathname =
    MENU_SERVICE_LINKS.find((item) => item.pageKey === pageKey)?.href ??
    "/services";
  const dict = getDictionary(locale);
  const seo = getSeoCopy(locale).services[pageKey];

  return (
    <>
      <BreadcrumbJsonLd
        locale={locale}
        items={[
          { name: dict.meta.siteName, pathname: "/" },
          {
            name: dict.menu.servicesHeading,
            pathname: "/services",
          },
          { name: dict.pages.services[pageKey].title, pathname },
        ]}
      />
      <ServiceJsonLd
        locale={locale}
        pathname={pathname}
        name={dict.pages.services[pageKey].title}
        description={seo.description}
      />
      <ServiceHero pageKey={pageKey} />
      <HomePageSections
        featuredTab={featuredTab}
        excludeShowcasePageKey={pageKey}
        faqPageKey={pageKey}
      />
    </>
  );
}

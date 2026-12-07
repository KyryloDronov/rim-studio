import { HomePageSections } from "@/components/HomePageSections";
import { ServiceHero } from "@/components/Hero/ServiceHero";
import { BreadcrumbJsonLd } from "@/components/Seo/BreadcrumbJsonLd";
import { ServiceJsonLd } from "@/components/Seo/ServiceJsonLd";
import { StickyContactBar } from "@/components/WheelStraighteningLanding/StickyContactBar";
import { getWheelStraighteningLandingCopy } from "@/content/wheel-straightening-landing";
import { getDictionary } from "@/i18n/dictionaries";
import { getSeoCopy } from "@/i18n/seo";
import type { Locale } from "@/i18n/types";

import styles from "./style.module.css";

const PATH = "/services/wheel-straightening";
const PAGE_KEY = "wheelStraightening" as const;

type WheelStraighteningLandingProps = Readonly<{
  locale: Locale;
}>;

/**
 * Same stack as other service landings (video banner + HomePageSections),
 * plus mobile Call/WhatsApp sticky bar for Ads.
 */
export function WheelStraighteningLanding({
  locale,
}: WheelStraighteningLandingProps) {
  const dict = getDictionary(locale);
  const seo = getSeoCopy(locale).services[PAGE_KEY];
  const sticky = getWheelStraighteningLandingCopy(locale).sticky;

  return (
    <div className={styles.page}>
      <BreadcrumbJsonLd
        locale={locale}
        items={[
          { name: dict.meta.siteName, pathname: "/" },
          {
            name: dict.menu.servicesHeading,
            pathname: "/services",
          },
          { name: dict.pages.services[PAGE_KEY].title, pathname: PATH },
        ]}
      />
      <ServiceJsonLd
        locale={locale}
        pathname={PATH}
        name={dict.pages.services[PAGE_KEY].title}
        description={seo.description}
      />
      <ServiceHero pageKey={PAGE_KEY} />
      <HomePageSections
        featuredTab="repair"
        excludeShowcasePageKey={PAGE_KEY}
        faqPageKey={PAGE_KEY}
      />
      <StickyContactBar copy={sticky} />
    </div>
  );
}

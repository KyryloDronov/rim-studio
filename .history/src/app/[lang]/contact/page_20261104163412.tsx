import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ContactPageSection } from "@/components/ContactPage";
import { BreadcrumbJsonLd } from "@/components/Seo/BreadcrumbJsonLd";
import { WebPageJsonLd } from "@/components/Seo/WebPageJsonLd";
import { getDictionary } from "@/i18n/dictionaries";
import { getSeoCopy } from "@/i18n/seo";
import { isLocale } from "@/i18n/types";
import { buildPageMetadata } from "@/lib/seo-metadata";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/contact">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();

  return buildPageMetadata(lang, "/contact", { seo: getSeoCopy(lang).contact });
}

export default async function ContactPage({
  params,
}: PageProps<"/[lang]/contact">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();

  const dict = getDictionary(lang);
  const seo = getSeoCopy(lang).contact;

  return (
    <>
      <BreadcrumbJsonLd
        locale={lang}
        items={[
          { name: dict.meta.siteName, pathname: "/" },
          { name: dict.menu.studio.contact, pathname: "/contact" },
        ]}
      />
      <WebPageJsonLd
        locale={lang}
        pathname="/contact"
        name={seo.title}
        description={seo.description}
        type="ContactPage"
      />
      <ContactPageSection />
    </>
  );
}

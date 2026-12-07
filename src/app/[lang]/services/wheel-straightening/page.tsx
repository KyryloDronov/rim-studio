import { notFound } from "next/navigation";
import { WheelStraighteningLanding } from "@/components/WheelStraighteningLanding";
import { isLocale } from "@/i18n/types";
import { buildServiceLandingMetadata } from "@/lib/service-landing-meta";

const PATH = "/services/wheel-straightening";
const PAGE_KEY = "wheelStraightening" as const;

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/services/wheel-straightening">) {
  const { lang } = await params;
  return buildServiceLandingMetadata(lang, PAGE_KEY, PATH);
}

export default async function WheelStraighteningPage({
  params,
}: PageProps<"/[lang]/services/wheel-straightening">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();

  return <WheelStraighteningLanding locale={lang} />;
}

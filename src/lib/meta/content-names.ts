import type { ConsultationSourceId } from "@/content/consultation-sources";
import { MENU_SERVICE_LINKS } from "@/content/site-pages";

const LEAD_CONTENT_NAMES: Record<ConsultationSourceId, string> = {
  home: "consultation-hero",
  wheelPainting: "service-wheel-painting",
  wheelRepair: "service-wheel-repair",
  wheelStraightening: "service-wheel-straightening",
  diamondCutting: "service-diamond-cutting",
  tireMounting: "service-tire-mounting",
  caliperPainting: "service-caliper-painting",
  motorcycleWheelPainting: "service-motorcycle-wheel-painting",
  tigWelding: "service-tig-welding",
  benefits: "section-benefits",
  process: "section-process",
  about: "section-about",
  beforeAfter: "section-before-after",
  firstVisitPromo: "first-visit-promo",
  visitMap: "visit-map-callback",
  contactSheet: "contact-sheet-callback",
  contactPage: "contact-page-form",
};

export function leadContentName(source: ConsultationSourceId): string {
  return LEAD_CONTENT_NAMES[source] ?? source;
}

export type ViewContentPayload = Readonly<{
  contentName: string;
  contentIds: ReadonlyArray<string>;
}>;

/** Strip locale prefix: `/ru/services/...` → `/services/...`. */
export function stripLocalePrefix(pathname: string): string {
  return pathname.replace(/^\/(ru|pl)(?=\/|$)/, "") || "/";
}

export function viewContentForPath(
  pathname: string,
): ViewContentPayload | null {
  const path = stripLocalePrefix(pathname);
  const normalized =
    path.endsWith("/") && path.length > 1 ? path.slice(0, -1) : path;

  if (normalized === "/services") {
    return {
      contentName: "services-hub",
      contentIds: ["services-hub"],
    };
  }

  for (const link of MENU_SERVICE_LINKS) {
    if (
      normalized === link.href ||
      normalized.startsWith(`${link.href}/`)
    ) {
      return {
        contentName: `service-${link.pageKey}`,
        contentIds: [link.pageKey],
      };
    }
  }

  return null;
}

export function pricingViewContent(
  tabId?: string,
): ViewContentPayload {
  const id = tabId ? `pricing-${tabId}` : "pricing";
  return {
    contentName: id,
    contentIds: [id],
  };
}

import { META_PIXEL_ID, isMetaPixelConfigured } from "@/lib/meta/config";
import { createMetaEventId } from "@/lib/meta/event-id";
import type { ViewContentPayload } from "@/lib/meta/content-names";

type FbqCommand = (...args: unknown[]) => void;

type FbqFn = FbqCommand & {
  callMethod?: FbqCommand;
  queue: unknown[];
  loaded: boolean;
  version: string;
  push: FbqCommand;
};

declare global {
  interface Window {
    fbq?: FbqFn;
    _fbq?: FbqFn;
  }
}

function fbq(...args: unknown[]): void {
  if (typeof window === "undefined") return;
  if (!isMetaPixelConfigured()) return;
  window.fbq?.(...args);
}

export function initMetaPixel(): void {
  if (typeof window === "undefined" || !isMetaPixelConfigured()) return;
  if (window.fbq) return;

  const n = function (...args: unknown[]) {
    // eslint-disable-next-line prefer-rest-params -- Meta snippet shape
    (n as FbqFn).callMethod
      ? (n as FbqFn).callMethod!(...args)
      : (n as FbqFn).queue.push(args);
  } as FbqFn;

  n.queue = [];
  n.loaded = true;
  n.version = "2.0";
  n.push = n;
  window.fbq = n;
  window._fbq = n;

  fbq("init", META_PIXEL_ID);
}

export function trackMetaPageView(eventId = createMetaEventId()): string {
  fbq("track", "PageView", {}, { eventID: eventId });
  return eventId;
}

export function trackMetaViewContent(
  payload: ViewContentPayload,
  eventId = createMetaEventId(),
): string {
  fbq(
    "track",
    "ViewContent",
    {
      content_name: payload.contentName,
      content_ids: [...payload.contentIds],
      content_type: "product",
      currency: "PLN",
    },
    { eventID: eventId },
  );
  return eventId;
}

export function trackMetaLead(
  contentName: string,
  eventId = createMetaEventId(),
): string {
  fbq(
    "track",
    "Lead",
    {
      content_name: contentName,
      content_category: "consultation",
      currency: "PLN",
    },
    { eventID: eventId },
  );
  return eventId;
}

export type MetaContactChannel =
  | "phone"
  | "whatsapp"
  | "email"
  | "instagram";

export function trackMetaContact(
  channel: MetaContactChannel,
  eventId = createMetaEventId(),
): string {
  fbq(
    "track",
    "Contact",
    { content_name: channel },
    { eventID: eventId },
  );
  return eventId;
}

export function trackMetaFindLocation(
  contentName: "address-click" | "google-directions",
  eventId = createMetaEventId(),
): string {
  fbq(
    "track",
    "FindLocation",
    { content_name: contentName },
    { eventID: eventId },
  );
  return eventId;
}

export function resolveContactChannelFromHref(
  href: string,
): MetaContactChannel | null {
  const value = href.trim().toLowerCase();
  if (value.startsWith("tel:")) return "phone";
  if (value.startsWith("mailto:")) return "email";
  if (
    value.includes("wa.me/") ||
    value.includes("api.whatsapp.com") ||
    value.includes("whatsapp.com")
  ) {
    return "whatsapp";
  }
  /* Instagram DM deep link only — profile links are not Contact. */
  if (value.includes("ig.me/")) {
    return "instagram";
  }
  return null;
}

export function isGoogleMapsHref(href: string): boolean {
  const value = href.trim().toLowerCase();
  return (
    value.includes("google.com/maps") ||
    value.includes("maps.google.") ||
    value.includes("maps.app.goo.gl")
  );
}

import { pushDataLayer } from "@/lib/analytics/data-layer";
import { isGtmConfigured } from "@/lib/analytics/config";
import { detectLocaleFromPath } from "@/i18n/paths";
import { createMetaEventId } from "@/lib/meta/event-id";
import type { ViewContentPayload } from "@/lib/meta/content-names";
import type { MetaContactChannel } from "@/lib/meta/pixel";

function pageContext() {
  if (typeof window === "undefined") {
    return {
      page_path: "/",
      page_location: "",
      page_title: "",
      language: "pl" as const,
    };
  }
  const page_path = window.location.pathname;
  return {
    page_path,
    page_location: window.location.href,
    page_title: document.title,
    language: detectLocaleFromPath(page_path),
  };
}

function push(event: string, params: Record<string, unknown> = {}): string {
  const event_id =
    typeof params.event_id === "string"
      ? params.event_id
      : createMetaEventId();
  if (!isGtmConfigured()) return event_id;
  pushDataLayer({
    event,
    event_id,
    ...pageContext(),
    ...params,
  });
  return event_id;
}

export function trackGaPageView(eventId?: string): string {
  return push("page_view", eventId ? { event_id: eventId } : {});
}

export function trackGaViewItem(
  payload: ViewContentPayload,
  eventId?: string,
): string {
  return push("view_item", {
    ...(eventId ? { event_id: eventId } : {}),
    item_id: payload.contentIds[0] ?? payload.contentName,
    item_name: payload.contentName,
    content_ids: [...payload.contentIds],
    content_name: payload.contentName,
  });
}

export function trackGaViewPricing(
  payload: ViewContentPayload,
  eventId?: string,
): string {
  return push("view_pricing", {
    ...(eventId ? { event_id: eventId } : {}),
    content_ids: [...payload.contentIds],
    content_name: payload.contentName,
  });
}

export function trackGaLead(
  contentName: string,
  eventId = createMetaEventId(),
): string {
  return push("generate_lead", {
    event_id: eventId,
    lead_source: contentName,
    content_name: contentName,
    currency: "PLN",
  });
}

export function trackGaContact(
  method: MetaContactChannel,
  eventId?: string,
): string {
  return push("contact", {
    ...(eventId ? { event_id: eventId } : {}),
    method,
    content_name: method,
  });
}

export function trackGaFindLocation(
  method: "address-click" | "google-directions" = "google-directions",
  eventId?: string,
): string {
  return push("find_location", {
    ...(eventId ? { event_id: eventId } : {}),
    method,
    content_name: method,
  });
}

export function trackGaBooksyOpen(eventId?: string): string {
  return push("booksy_open", eventId ? { event_id: eventId } : {});
}

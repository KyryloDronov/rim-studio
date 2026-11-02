import { createHash } from "node:crypto";
import { META_PIXEL_ID } from "@/lib/meta/config";

const GRAPH_API_VERSION = "v21.0";

export type CapiUserData = Readonly<{
  phoneDigits?: string;
  email?: string;
  clientIpAddress?: string;
  clientUserAgent?: string;
  fbp?: string;
  fbc?: string;
}>;

export type CapiCustomData = Readonly<{
  contentName?: string;
  contentIds?: ReadonlyArray<string>;
  contentCategory?: string;
  currency?: string;
}>;

export type SendCapiEventInput = Readonly<{
  eventName: "Lead" | "Contact" | "FindLocation" | "ViewContent" | "PageView";
  eventId: string;
  eventSourceUrl?: string;
  userData?: CapiUserData;
  customData?: CapiCustomData;
}>;

function sha256Hex(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

function normalizePhoneForHash(digits: string): string {
  return digits.replace(/\D/g, "");
}

function buildUserData(data: CapiUserData | undefined): Record<string, unknown> {
  if (!data) return {};
  const out: Record<string, unknown> = {};

  if (data.phoneDigits) {
    const ph = normalizePhoneForHash(data.phoneDigits);
    if (ph.length >= 8) out.ph = [sha256Hex(ph)];
  }
  if (data.email) {
    const email = data.email.trim().toLowerCase();
    if (email) out.em = [sha256Hex(email)];
  }
  if (data.clientIpAddress) out.client_ip_address = data.clientIpAddress;
  if (data.clientUserAgent) out.client_user_agent = data.clientUserAgent;
  if (data.fbp) out.fbp = data.fbp;
  if (data.fbc) out.fbc = data.fbc;

  return out;
}

function buildCustomData(
  data: CapiCustomData | undefined,
): Record<string, unknown> | undefined {
  if (!data) return undefined;
  const out: Record<string, unknown> = {};
  if (data.contentName) out.content_name = data.contentName;
  if (data.contentIds?.length) out.content_ids = [...data.contentIds];
  if (data.contentCategory) out.content_category = data.contentCategory;
  if (data.currency) out.currency = data.currency;
  return Object.keys(out).length ? out : undefined;
}

/**
 * Send a Meta Conversions API event. Failures are logged and do not throw —
 * lead UX must not break if CAPI is misconfigured.
 */
export async function sendMetaCapiEvent(
  input: SendCapiEventInput,
): Promise<Readonly<{ ok: boolean; skipped?: boolean }>> {
  const token = process.env.META_CAPI_ACCESS_TOKEN?.trim();
  if (!META_PIXEL_ID || !token) {
    return { ok: false, skipped: true };
  }

  const event: Record<string, unknown> = {
    event_name: input.eventName,
    event_time: Math.floor(Date.now() / 1000),
    event_id: input.eventId,
    action_source: "website",
    user_data: buildUserData(input.userData),
  };

  if (input.eventSourceUrl) {
    event.event_source_url = input.eventSourceUrl;
  }

  const customData = buildCustomData(input.customData);
  if (customData) event.custom_data = customData;

  const body: Record<string, unknown> = {
    data: [event],
  };

  const testCode = process.env.META_CAPI_TEST_EVENT_CODE?.trim();
  if (testCode) {
    body.test_event_code = testCode;
  }

  try {
    const url = `https://graph.facebook.com/${GRAPH_API_VERSION}/${META_PIXEL_ID}/events?access_token=${encodeURIComponent(token)}`;
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const text = await response.text().catch(() => "");
      console.error("[meta-capi]", response.status, text.slice(0, 400));
      return { ok: false };
    }

    return { ok: true };
  } catch (error) {
    console.error("[meta-capi]", error);
    return { ok: false };
  }
}

export function clientIpFromRequest(request: Request): string | undefined {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return request.headers.get("x-real-ip")?.trim() || undefined;
}

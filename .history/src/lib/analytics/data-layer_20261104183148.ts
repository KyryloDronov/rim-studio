type DataLayerEntry = Record<string, unknown> | IArguments;

declare global {
  interface Window {
    dataLayer?: DataLayerEntry[];
    gtag?: (...args: unknown[]) => void;
  }
}

export function ensureDataLayer(): void {
  if (typeof window === "undefined") return;
  window.dataLayer = window.dataLayer ?? [];
}

/** Consent Mode v2 defaults — analytics always on (cookie notice only). */
export function setAnalyticsConsentGranted(): void {
  if (typeof window === "undefined") return;
  ensureDataLayer();
  window.gtag =
    window.gtag ??
    function gtag(...args: unknown[]) {
      window.dataLayer?.push(args as unknown as IArguments);
    };
  window.gtag("consent", "default", {
    analytics_storage: "granted",
    ad_storage: "granted",
    ad_user_data: "granted",
    ad_personalization: "granted",
  });
}

export function pushDataLayer(payload: Record<string, unknown>): void {
  if (typeof window === "undefined") return;
  ensureDataLayer();
  window.dataLayer?.push(payload);
}

"use client";

import { useEffect, useRef } from "react";
import { trackGaViewPricing } from "@/lib/analytics/track";
import {
  pricingViewContent,
  type ViewContentPayload,
} from "@/lib/meta/content-names";
import { isMetaPixelConfigured } from "@/lib/meta/config";
import { trackMetaViewContent } from "@/lib/meta/pixel";
import { isGtmConfigured } from "@/lib/analytics/config";

type MetaViewContentProps = Readonly<{
  /** Stable key so we fire once per mount key (e.g. pricing tab). */
  contentKey: string;
  payload?: ViewContentPayload;
}>;

/** Fire Meta ViewContent + GA `view_pricing` once when a section mounts. */
export function MetaViewContent({ contentKey, payload }: MetaViewContentProps) {
  const sentRef = useRef<string | null>(null);

  useEffect(() => {
    if (sentRef.current === contentKey) return;
    sentRef.current = contentKey;
    const next = payload ?? pricingViewContent();
    if (isMetaPixelConfigured()) trackMetaViewContent(next);
    if (isGtmConfigured()) trackGaViewPricing(next);
    // Fire once per contentKey; ignore payload identity churn.
    // eslint-disable-next-line react-hooks/exhaustive-deps -- contentKey is the dedupe key
  }, [contentKey]);

  return null;
}

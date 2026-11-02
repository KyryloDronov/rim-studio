"use client";

import { useEffect, useRef } from "react";
import {
  pricingViewContent,
  type ViewContentPayload,
} from "@/lib/meta/content-names";
import { isMetaPixelConfigured } from "@/lib/meta/config";
import { trackMetaViewContent } from "@/lib/meta/pixel";

type MetaViewContentProps = Readonly<{
  /** Stable key so we fire once per mount key (e.g. pricing tab). */
  contentKey: string;
  payload?: ViewContentPayload;
}>;

/** Fire ViewContent once when a section mounts (pricing, etc.). */
export function MetaViewContent({ contentKey, payload }: MetaViewContentProps) {
  const sentRef = useRef<string | null>(null);

  useEffect(() => {
    if (!isMetaPixelConfigured()) return;
    if (sentRef.current === contentKey) return;
    sentRef.current = contentKey;
    trackMetaViewContent(payload ?? pricingViewContent());
    // Fire once per contentKey; ignore payload identity churn.
    // eslint-disable-next-line react-hooks/exhaustive-deps -- contentKey is the dedupe key
  }, [contentKey]);

  return null;
}

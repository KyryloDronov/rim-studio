"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { isGtmConfigured } from "@/lib/analytics/config";
import {
  trackGaFindLocation,
  trackGaPageView,
  trackGaContact,
  trackGaViewItem,
} from "@/lib/analytics/track";
import { viewContentForPath } from "@/lib/meta/content-names";
import {
  isGoogleMapsHref,
  resolveContactChannelFromHref,
} from "@/lib/meta/pixel";

function trackRoute(pathname: string): void {
  trackGaPageView();
  const viewItem = viewContentForPath(pathname);
  if (viewItem) trackGaViewItem(viewItem);
}

/**
 * SPA page_view / view_item + delegated contact / maps clicks for GTM Data Layer.
 */
export function AnalyticsRouteListener() {
  const pathname = usePathname() ?? "/";
  const lastTrackedPathRef = useRef<string | null>(null);

  useEffect(() => {
    if (!isGtmConfigured()) return;
    if (lastTrackedPathRef.current === pathname) return;
    lastTrackedPathRef.current = pathname;
    trackRoute(pathname);
  }, [pathname]);

  useEffect(() => {
    if (!isGtmConfigured()) return;

    const onClickCapture = (event: MouseEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;

      const anchor = target.closest("a");
      if (!(anchor instanceof HTMLAnchorElement)) return;

      const href = anchor.getAttribute("href") ?? "";
      if (!href) return;

      const channel = resolveContactChannelFromHref(href);
      if (channel) {
        trackGaContact(channel);
        return;
      }

      if (isGoogleMapsHref(href)) {
        trackGaFindLocation("google-directions");
      }
    };

    document.addEventListener("click", onClickCapture, true);
    return () => {
      document.removeEventListener("click", onClickCapture, true);
    };
  }, []);

  return null;
}

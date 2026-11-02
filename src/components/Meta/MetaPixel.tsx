"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { META_PIXEL_ID, isMetaPixelConfigured } from "@/lib/meta/config";
import { viewContentForPath } from "@/lib/meta/content-names";
import {
  isGoogleMapsHref,
  resolveContactChannelFromHref,
  trackMetaFindLocation,
  trackMetaContact,
  trackMetaPageView,
  trackMetaViewContent,
} from "@/lib/meta/pixel";

function trackRoute(pathname: string): void {
  trackMetaPageView();
  const viewContent = viewContentForPath(pathname);
  if (viewContent) trackMetaViewContent(viewContent);
}

/**
 * Official Meta Pixel bootstrap + SPA PageView / ViewContent + delegated
 * Contact / FindLocation clicks (tel, mailto, WhatsApp, Maps).
 */
export function MetaPixel() {
  const pathname = usePathname() ?? "/";
  const pathnameRef = useRef(pathname);
  const lastTrackedPathRef = useRef<string | null>(null);
  const scriptReadyRef = useRef(false);

  pathnameRef.current = pathname;

  useEffect(() => {
    if (!isMetaPixelConfigured() || !scriptReadyRef.current) return;
    if (lastTrackedPathRef.current === pathname) return;
    lastTrackedPathRef.current = pathname;
    trackRoute(pathname);
  }, [pathname]);

  useEffect(() => {
    if (!isMetaPixelConfigured()) return;

    const onClickCapture = (event: MouseEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;

      const anchor = target.closest("a");
      if (!(anchor instanceof HTMLAnchorElement)) return;

      const href = anchor.getAttribute("href") ?? "";
      if (!href) return;

      const channel = resolveContactChannelFromHref(href);
      if (channel) {
        trackMetaContact(channel);
        return;
      }

      if (isGoogleMapsHref(href)) {
        trackMetaFindLocation("google-directions");
      }
    };

    document.addEventListener("click", onClickCapture, true);
    return () => {
      document.removeEventListener("click", onClickCapture, true);
    };
  }, []);

  if (!isMetaPixelConfigured()) return null;

  const noscriptSrc = `https://www.facebook.com/tr?id=${encodeURIComponent(META_PIXEL_ID)}&ev=PageView&noscript=1`;

  return (
    <>
      <Script
        id="meta-pixel"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{
          __html: `
!function(f,b,e,v,n,t,s)
{if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};
if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];
s.parentNode.insertBefore(t,s)}(window, document,'script',
'https://connect.facebook.net/en_US/fbevents.js');
fbq('init', '${META_PIXEL_ID}');
          `.trim(),
        }}
        onReady={() => {
          scriptReadyRef.current = true;
          const currentPath = pathnameRef.current;
          if (lastTrackedPathRef.current === currentPath) return;
          lastTrackedPathRef.current = currentPath;
          trackRoute(currentPath);
        }}
      />
      <noscript>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          height={1}
          width={1}
          style={{ display: "none" }}
          src={noscriptSrc}
          alt=""
        />
      </noscript>
    </>
  );
}

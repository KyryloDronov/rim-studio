"use client";

import Script from "next/script";
import { useEffect } from "react";
import { GTM_ID, isGtmConfigured } from "@/lib/analytics/config";
import {
  ensureDataLayer,
  setAnalyticsConsentGranted,
} from "@/lib/analytics/data-layer";

/**
 * Google Tag Manager bootstrap + Consent Mode defaults (granted).
 * Container ID: `NEXT_PUBLIC_GTM_ID` (e.g. GTM-XXXXXXX).
 */
export function Gtm() {
  useEffect(() => {
    if (!isGtmConfigured()) return;
    ensureDataLayer();
    setAnalyticsConsentGranted();
  }, []);

  if (!isGtmConfigured()) return null;

  return (
    <>
      <Script
        id="gtm-consent"
        strategy="beforeInteractive"
        dangerouslySetInnerHTML={{
          __html: `
window.dataLayer=window.dataLayer||[];
function gtag(){dataLayer.push(arguments);}
gtag('consent','default',{
  analytics_storage:'granted',
  ad_storage:'granted',
  ad_user_data:'granted',
  ad_personalization:'granted'
});
          `.trim(),
        }}
      />
      <Script
        id="gtm"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{
          __html: `
(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','${GTM_ID}');
          `.trim(),
        }}
      />
      <noscript>
        <iframe
          src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`}
          height={0}
          width={0}
          style={{ display: "none", visibility: "hidden" }}
          title="Google Tag Manager"
        />
      </noscript>
    </>
  );
}

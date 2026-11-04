"use client";

import Script from "next/script";

const BOOKSY_WIDGET_ID =
  process.env.NEXT_PUBLIC_BOOKSY_WIDGET_ID?.trim() || "364393";
const BOOKSY_COUNTRY =
  process.env.NEXT_PUBLIC_BOOKSY_COUNTRY?.trim() || "pl";
/** Booksy embed lang from the provided snippet (`uk`). */
const BOOKSY_LANG = process.env.NEXT_PUBLIC_BOOKSY_LANG?.trim() || "uk";

/**
 * Booksy floating booking button — one script for the whole site shell
 * (appears on every page).
 */
export function BooksyWidget() {
  const src = `https://booksy.com/widget/code.js?id=${encodeURIComponent(BOOKSY_WIDGET_ID)}&country=${encodeURIComponent(BOOKSY_COUNTRY)}&lang=${encodeURIComponent(BOOKSY_LANG)}`;

  return (
    <Script id="booksy-widget" src={src} strategy="afterInteractive" />
  );
}

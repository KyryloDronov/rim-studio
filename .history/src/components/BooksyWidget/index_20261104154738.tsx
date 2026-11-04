"use client";

import { CalendarDays } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useLocale } from "@/i18n/LocaleProvider";

import styles from "./style.module.css";

const BOOKSY_WIDGET_ID =
  process.env.NEXT_PUBLIC_BOOKSY_WIDGET_ID?.trim() || "364393";
const BOOKSY_COUNTRY =
  process.env.NEXT_PUBLIC_BOOKSY_COUNTRY?.trim() || "pl";
/** Booksy embed lang from the provided snippet (`uk`). */
const BOOKSY_LANG = process.env.NEXT_PUBLIC_BOOKSY_LANG?.trim() || "uk";

const FAB_LABEL = {
  pl: "Zarezerwuj",
  ru: "Записаться",
} as const;

declare global {
  interface Window {
    booksy?: unknown;
  }
}

/**
 * Booksy booking: hidden native button (injected by their script) + our FAB.
 * Script mounts inside a fixed zero-size host so it cannot stretch the page.
 */
export function BooksyWidget() {
  const { locale } = useLocale();
  const hostRef = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    if (!host || host.dataset.booksyMounted === "1") return;

    const src = `https://booksy.com/widget/code.js?id=${encodeURIComponent(BOOKSY_WIDGET_ID)}&country=${encodeURIComponent(BOOKSY_COUNTRY)}&lang=${encodeURIComponent(BOOKSY_LANG)}`;

    const script = document.createElement("script");
    script.src = src;
    script.async = true;
    script.dataset.booksyEmbed = "1";

    const markReady = () => {
      /* Button appears synchronously after script eval in most cases. */
      requestAnimationFrame(() => setReady(true));
    };

    script.addEventListener("load", markReady);
    host.appendChild(script);
    host.dataset.booksyMounted = "1";

    /* Fallback if load already fired / cached. */
    const timer = window.setTimeout(markReady, 1200);

    return () => {
      window.clearTimeout(timer);
      script.removeEventListener("load", markReady);
      try {
        script.remove();
      } catch {
        /* ignore */
      }
      delete host.dataset.booksyMounted;
      if (typeof window !== "undefined") {
        delete window.booksy;
      }
      setReady(false);
    };
  }, []);

  const openBooksy = useCallback(() => {
    const button = hostRef.current?.querySelector<HTMLElement>(
      ".booksy-widget-button",
    );
    button?.click();
  }, []);

  return (
    <>
      <div ref={hostRef} className={styles.host} aria-hidden />
      <button
        type="button"
        className={styles.fab}
        onClick={openBooksy}
        disabled={!ready}
        aria-busy={!ready}
        aria-label={FAB_LABEL[locale]}
      >
        <span className={styles.fabIcon} aria-hidden>
          <CalendarDays strokeWidth={1.75} />
        </span>
        <span className={styles.fabLabel}>{FAB_LABEL[locale]}</span>
      </button>
    </>
  );
}

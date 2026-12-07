"use client";

import { CalendarDays } from "lucide-react";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useBooksy } from "@/components/BooksyWidget/BooksyContext";
import { trackGaBooksyOpen } from "@/lib/analytics/track";
import { useLocale } from "@/i18n/LocaleProvider";
import { lockScroll } from "@/lib/scrollLock";

import styles from "./style.module.css";

export { BooksyProvider, useBooksy } from "@/components/BooksyWidget/BooksyContext";

const BOOKSY_WIDGET_ID =
  process.env.NEXT_PUBLIC_BOOKSY_WIDGET_ID?.trim() || "364393";
/** Studio is in Poland — Booksy marketplace country is always PL. */
const BOOKSY_COUNTRY = "pl";

const FAB_LABEL = {
  pl: "Zarezerwuj",
  ru: "Записаться",
} as const;

const CLOSE_LABEL = {
  pl: "Zamknij rezerwację",
  ru: "Закрыть запись",
} as const;

declare global {
  interface Window {
    booksy?: unknown;
  }
}

function closeBooksyDialog(): void {
  document.querySelectorAll(".booksy-widget-dialog").forEach((el) => el.remove());
  document
    .querySelectorAll(".booksy-widget-overlay")
    .forEach((el) => el.remove());
  document
    .querySelectorAll(".booksy-widget-mobile-overlay")
    .forEach((el) => el.remove());
}

function ensureCloseButton(
  dialog: HTMLElement,
  closeLabel: string,
): void {
  if (dialog.querySelector(".rim-booksy-close")) return;

  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "rim-booksy-close";
  btn.setAttribute("aria-label", closeLabel);
  btn.innerHTML =
    '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  btn.addEventListener("click", (event) => {
    event.preventDefault();
    event.stopPropagation();
    closeBooksyDialog();
  });
  dialog.appendChild(btn);
}

function wireOverlay(overlay: HTMLElement): void {
  if (overlay.dataset.rimBooksyWired === "1") return;
  overlay.dataset.rimBooksyWired = "1";
  overlay.addEventListener("click", (event) => {
    if (event.target !== overlay) return;
    closeBooksyDialog();
  });
}

/**
 * Booksy booking: hidden native button (injected by their script) + our FAB.
 * Script mounts inside a fixed zero-size host so it cannot stretch the page.
 * When their dialog opens we widen it, add a sticky close control, and close
 * on outside click.
 */
export function BooksyWidget() {
  const { locale } = useLocale();
  const pathname = usePathname() ?? "/";
  const { registerBooksyOpen } = useBooksy();
  const hostRef = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const releaseScrollRef = useRef<(() => void) | undefined>(undefined);
  /* Ads landing has its own sticky Call/WhatsApp bar — hide FAB on mobile. */
  const hideFabOnMobile = useMemo(() => {
    const path = pathname.replace(/^\/(ru|pl)(?=\/|$)/, "") || "/";
    return (
      path === "/services/wheel-straightening" ||
      path.startsWith("/services/wheel-straightening/")
    );
  }, [pathname]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    setReady(false);
    host.replaceChildren();
    delete host.dataset.booksyMounted;
    if (typeof window !== "undefined") {
      delete window.booksy;
    }

    /* Widget UI language follows site locale (pl | ru). */
    const booksyLang = locale === "ru" ? "ru" : "pl";
    const src = `https://booksy.com/widget/code.js?id=${encodeURIComponent(BOOKSY_WIDGET_ID)}&country=${encodeURIComponent(BOOKSY_COUNTRY)}&lang=${encodeURIComponent(booksyLang)}`;

    const script = document.createElement("script");
    script.src = src;
    script.async = true;
    script.dataset.booksyEmbed = "1";

    const markReady = () => {
      requestAnimationFrame(() => setReady(true));
    };

    script.addEventListener("load", markReady);
    host.appendChild(script);
    host.dataset.booksyMounted = "1";

    const timer = window.setTimeout(markReady, 1200);

    return () => {
      window.clearTimeout(timer);
      script.removeEventListener("load", markReady);
      try {
        script.remove();
      } catch {
        /* ignore */
      }
      host.replaceChildren();
      delete host.dataset.booksyMounted;
      if (typeof window !== "undefined") {
        delete window.booksy;
      }
      setReady(false);
    };
  }, [locale]);

  useEffect(() => {
    const syncChrome = () => {
      const dialog = document.querySelector<HTMLElement>(
        ".booksy-widget-dialog",
      );
      const overlay = document.querySelector<HTMLElement>(
        ".booksy-widget-overlay",
      );

      if (overlay) wireOverlay(overlay);
      if (dialog) ensureCloseButton(dialog, CLOSE_LABEL[locale]);

      const open = Boolean(dialog || overlay);
      if (open && !releaseScrollRef.current) {
        releaseScrollRef.current = lockScroll();
      }
      if (!open && releaseScrollRef.current) {
        releaseScrollRef.current();
        releaseScrollRef.current = undefined;
      }
    };

    syncChrome();

    const observer = new MutationObserver(syncChrome);
    observer.observe(document.body, { childList: true, subtree: true });

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (!document.querySelector(".booksy-widget-dialog")) return;
      closeBooksyDialog();
    };
    document.addEventListener("keydown", onKeyDown);

    return () => {
      observer.disconnect();
      document.removeEventListener("keydown", onKeyDown);
      releaseScrollRef.current?.();
      releaseScrollRef.current = undefined;
    };
  }, [locale]);

  const openBooksy = useCallback(() => {
    trackGaBooksyOpen();
    const button = hostRef.current?.querySelector<HTMLElement>(
      ".booksy-widget-button",
    );
    button?.click();
  }, []);

  useEffect(() => {
    registerBooksyOpen(openBooksy, ready);
    return () => registerBooksyOpen(null, false);
  }, [openBooksy, ready, registerBooksyOpen]);

  return (
    <>
      <div ref={hostRef} className={styles.host} aria-hidden />
      <button
        type="button"
        className={`${styles.fab}${hideFabOnMobile ? ` ${styles.fabHiddenOnMobile}` : ""}`}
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

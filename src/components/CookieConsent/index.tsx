"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useLocale } from "@/i18n/LocaleProvider";
import { localizedPath } from "@/i18n/paths";
import {
  acknowledgeCookieNotice,
  hasAcknowledgedCookieNotice,
} from "@/lib/cookie-consent";

import styles from "./style.module.css";

/** Informational cookie notice — one confirm button; analytics always on. */
export function CookieConsent() {
  const { locale, t } = useLocale();
  const copy = t.cookieConsent;
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      setVisible(!hasAcknowledgedCookieNotice());
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  const confirm = useCallback(() => {
    acknowledgeCookieNotice();
    setVisible(false);
  }, []);

  if (!visible) return null;

  return (
    <div
      className={styles.banner}
      role="status"
      aria-live="polite"
      aria-label={copy.message}
    >
      <p className={styles.message}>
        {copy.message}{" "}
        <Link
          href={localizedPath(locale, "/legal/privacy")}
          className={styles.privacy}
        >
          {copy.privacy}
        </Link>
      </p>
      <div className={styles.actions}>
        <button type="button" className={styles.accept} onClick={confirm}>
          {copy.confirm}
        </button>
      </div>
    </div>
  );
}

"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useLocale } from "@/i18n/LocaleProvider";
import { localizedPath } from "@/i18n/paths";
import {
  readCookieConsent,
  writeCookieConsent,
  type CookieConsentValue,
} from "@/lib/cookie-consent";

import styles from "./style.module.css";

type CookieConsentProps = Readonly<{
  onChange?: (value: CookieConsentValue) => void;
}>;

export function CookieConsent({ onChange }: CookieConsentProps) {
  const { locale, t } = useLocale();
  const copy = t.cookieConsent;
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      setVisible(readCookieConsent() === null);
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  const choose = useCallback(
    (value: CookieConsentValue) => {
      writeCookieConsent(value);
      setVisible(false);
      onChange?.(value);
    },
    [onChange],
  );

  if (!visible) return null;

  return (
    <div
      className={styles.banner}
      role="dialog"
      aria-modal="false"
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
        <button
          type="button"
          className={styles.reject}
          onClick={() => choose("rejected")}
        >
          {copy.reject}
        </button>
        <button
          type="button"
          className={styles.accept}
          onClick={() => choose("accepted")}
        >
          {copy.accept}
        </button>
      </div>
    </div>
  );
}

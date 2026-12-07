"use client";

import { MessageCircle, Phone } from "lucide-react";
import {
  STUDIO_PHONE_HREF,
  STUDIO_WHATSAPP_HREF,
} from "@/content/studio-location";
import type { WheelStraighteningStickyCopy } from "@/content/wheel-straightening-landing";

import styles from "./style.module.css";

type StickyContactBarProps = Readonly<{
  copy: WheelStraighteningStickyCopy;
}>;

/** Mobile-only fixed Call + WhatsApp — conversion bar for Ads landings. */
export function StickyContactBar({ copy }: StickyContactBarProps) {
  return (
    <div className={styles.stickyBar} role="navigation" aria-label={copy.call}>
      <a
        href={STUDIO_PHONE_HREF}
        className={`${styles.stickyLink} ${styles.stickyCall}`}
      >
        <Phone width={18} height={18} strokeWidth={2} aria-hidden />
        {copy.call}
      </a>
      <a
        href={STUDIO_WHATSAPP_HREF}
        className={`${styles.stickyLink} ${styles.stickyWhatsApp}`}
        target="_blank"
        rel="noreferrer"
      >
        <MessageCircle width={18} height={18} strokeWidth={2} aria-hidden />
        {copy.whatsapp}
      </a>
    </div>
  );
}

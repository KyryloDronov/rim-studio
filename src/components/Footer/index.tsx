"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useReducedMotion } from "motion/react";
import { usePathname } from "next/navigation";
import { Fragment, useEffect, useId, useMemo, useRef } from "react";
import { runFooterScrollReveal, splitClaimRuns } from "@/animations";
import { LazyAmbientVideo } from "@/components/LazyAmbientVideo";
import { ProductCards } from "@/components/ProductCards";
import { FOOTER_RECENT_WORKS_VISIBLE } from "@/content/footer-sections";
import { STUDIO_SOCIAL } from "@/content/studio-location";
import { SHOWCASE_WORK_CARDS } from "@/content/showcase-cards";
import { useLocale } from "@/i18n/LocaleProvider";
import { localizedPath } from "@/i18n/paths";
import styles from "./style.module.css";

/* ---------- Static data (paths and visual hints) ----------------------- */

type FooterLink = Readonly<{
  href: string;
  labelKey: keyof FooterLinkLabels;
  external?: boolean;
}>;

type FooterLinkLabels = Readonly<{
  about: string;
  process: string;
  contact: string;
  privacy: string;
  terms: string;
}>;

const STUDIO_LINKS: ReadonlyArray<FooterLink> = [
  { href: "/contact", labelKey: "contact" },
];

const LEGAL_LINKS: ReadonlyArray<FooterLink> = [
  { href: "/legal/privacy", labelKey: "privacy" },
  { href: "/legal/terms", labelKey: "terms" },
];

/* ---------- Inline social icons (Instagram, Facebook) ------------------- */

function InstagramIcon() {
  return (
    <svg
      viewBox="0 0 17 16"
      fill="none"
      aria-hidden="true"
      className={styles.socialIcon}
    >
      <path
        d="M12.467 0H4.16C1.867 0 0 1.867 0 4.163v7.6C0 14.06 1.867 15.927 4.16 15.927h8.307c2.295 0 4.162-1.866 4.162-4.163v-7.6C16.629 1.867 14.762 0 12.467 0Zm-11 4.163c0-1.485 1.21-2.694 2.694-2.694h8.307c1.485 0 2.694 1.21 2.694 2.694v7.6c0 1.486-1.209 2.695-2.694 2.695H4.161c-1.485 0-2.694-1.21-2.694-2.694v-7.6Z"
        fill="currentColor"
      />
      <path
        d="M8.314 11.834a3.872 3.872 0 1 0 0-7.744 3.872 3.872 0 0 0 0 7.744Zm0-6.275a2.403 2.403 0 1 1 0 4.807 2.403 2.403 0 0 1 0-4.807Z"
        fill="currentColor"
      />
      <path
        d="M12.543 4.72a1.044 1.044 0 1 0 0-2.088 1.044 1.044 0 0 0 0 2.087Z"
        fill="currentColor"
      />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className={styles.socialIcon}
    >
      <path
        d="M8 0C3.582 0 0 3.582 0 8c0 3.989 2.924 7.301 6.75 7.902V9.781H4.719V8h2.031V6.237c0-2.005 1.194-3.11 3.022-3.11.875 0 1.79.156 1.79.156v1.969h-1.008c-.993 0-1.304.616-1.304 1.248V8h2.22l-.355 2.781h-1.865V15.9C13.076 15.301 16 11.989 16 8c0-4.418-3.582-8-8-8Z"
        fill="currentColor"
      />
    </svg>
  );
}

function WordmarkIcon() {
  return (
    <svg
      viewBox="0 0 150 32"
      fill="none"
      aria-hidden="true"
      className={styles.wordmark}
    >
      <text
        x="0"
        y="24"
        fontFamily="-apple-system, BlinkMacSystemFont, system-ui, sans-serif"
        fontSize="22"
        fontWeight="500"
        letterSpacing="-0.02em"
        fill="currentColor"
      >
        Rim Studio
      </text>
    </svg>
  );
}

/* ---------- Footer column (eyebrow + staggered links) ------------------- */

type FooterColumnProps = Readonly<{
  title: string;
  links: ReadonlyArray<FooterLink>;
  labels: FooterLinkLabels;
  delay: number;
  locale: Parameters<typeof localizedPath>[0];
  groupRef: (el: HTMLDivElement | null) => void;
}>;

function FooterColumn({
  title,
  links,
  labels,
  delay,
  locale,
  groupRef,
}: FooterColumnProps) {
  return (
    <nav className={styles.column} aria-label={title}>
      <p className={`${styles.eyebrow} ${styles.revealAlpha}`}>{title}</p>
      <div
        className={styles.columnLinks}
        data-delay={delay}
        ref={groupRef}
      >
        {links.map((link) => {
          const href = link.external
            ? link.href
            : localizedPath(locale, link.href);
          return (
            <a
              key={link.href}
              href={href}
              target={link.external ? "_blank" : undefined}
              rel={link.external ? "noreferrer" : undefined}
              className={`${styles.link} ${styles.revealLink}`}
            >
              <span className={styles.linkLabel}>{labels[link.labelKey]}</span>
            </a>
          );
        })}
      </div>
    </nav>
  );
}

type FooterServiceItem = Readonly<{ href: string; label: string }>;

type FooterServicesBlockProps = Readonly<{
  title: string;
  items: ReadonlyArray<FooterServiceItem>;
  delay: number;
  locale: Parameters<typeof localizedPath>[0];
  groupRef: (el: HTMLDivElement | null) => void;
}>;

function FooterServicesBlock({
  title,
  items,
  delay,
  locale,
  groupRef,
}: FooterServicesBlockProps) {
  const mid = Math.ceil(items.length / 2);
  const colA = items.slice(0, mid);
  const colB = items.slice(mid);

  return (
    <nav
      className={`${styles.column} ${styles.servicesColumn}`}
      aria-label={title}
    >
      <p className={`${styles.eyebrow} ${styles.revealAlpha}`}>{title}</p>
      <div
        className={styles.servicesGrid}
        data-delay={delay}
        ref={groupRef}
      >
        <ul className={styles.servicesList}>
          {colA.map((item) => (
            <li key={item.href}>
              <a
                href={localizedPath(locale, item.href)}
                className={`${styles.link} ${styles.revealLink}`}
              >
                <span className={styles.linkLabel}>{item.label}</span>
              </a>
            </li>
          ))}
        </ul>
        <ul className={styles.servicesList}>
          {colB.map((item) => (
            <li key={item.href}>
              <a
                href={localizedPath(locale, item.href)}
                className={`${styles.link} ${styles.revealLink}`}
              >
                <span className={styles.linkLabel}>{item.label}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}

/* ---------- Footer ------------------------------------------------------ */

type FooterProps = Readonly<{
  /** Lifts the footer above (e.g. while preloader is on). */
  ready?: boolean;
}>;

export function Footer({ ready = true }: FooterProps) {
  const { locale, t } = useLocale();
  const pathname = usePathname();
  const prefersReducedMotion = useReducedMotion();

  const rootRef = useRef<HTMLElement>(null);
  const topRef = useRef<HTMLDivElement | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const studioLinksRef = useRef<HTMLDivElement | null>(null);
  const serviceLinksRef = useRef<HTMLDivElement | null>(null);
  const legalLinksRef = useRef<HTMLDivElement | null>(null);

  /* Stable React keys for claim words — avoids `index` as key. */
  const reactId = useId();
  const claimSegments = useMemo(
    () => splitClaimRuns(reactId, t.footer.claimRuns),
    [reactId, t.footer.claimRuns],
  );

  /* Reveal-on-scroll — paused timelines + onEnter (same pattern as
     Showcase/Benefits). Re-arm on locale/claim copy changes. */
  useEffect(() => {
    if (globalThis.window === undefined) return;
    if (!ready) return;
    const root = rootRef.current;
    if (!root) return;

    let syncCleanup: (() => void) | undefined;
    const ctx = gsap.context(() => {
      syncCleanup = runFooterScrollReveal(
        {
          rootEl: root,
          topEl: topRef.current,
          bottomEl: bottomRef.current,
          studioLinks: studioLinksRef.current,
          serviceLinks: serviceLinksRef.current,
          legalLinks: legalLinksRef.current,
        },
        {
          revealAlpha: styles.revealAlpha,
          revealLine: styles.revealLine,
          revealLink: styles.revealLink,
          claimWord: styles.claimWord,
        },
        Boolean(prefersReducedMotion),
      );
    }, root);

    return () => {
      syncCleanup?.();
      ctx.revert();
    };
  }, [
    ready,
    prefersReducedMotion,
    locale,
    t.footer.claimRuns,
    t.footer.serviceItems,
  ]);

  /* Footer stays mounted across soft navigations — page height changes,
     so ScrollTrigger must re-measure or reveals never fire. */
  useEffect(() => {
    if (!ready || globalThis.window === undefined) return;
    const sync = () => ScrollTrigger.refresh();
    const raf = requestAnimationFrame(() => {
      sync();
      requestAnimationFrame(sync);
    });
    const t = window.setTimeout(sync, 350);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(t);
    };
  }, [pathname, ready]);

  const linkLabels: FooterLinkLabels = {
    ...t.footer.studioLinks,
    ...t.footer.legalLinks,
  };

  return (
    <footer
      ref={rootRef}
      className={styles.footer}
      data-ready={ready ? "true" : "false"}
    >
      {/* Below-fold ambient loop — load only when near viewport (LCP-safe). */}
      <div className={styles.videoBackground} aria-hidden="true">
        <LazyAmbientVideo src="/video/footer_video_bg.mp4" />
        <div className={styles.videoOverlay} />
      </div>

      <div className={styles.inner}>
        {/* Top row: brand block on the left, three nav columns on the
            right — matches the reference layout. */}
        <div className={styles.top} ref={topRef}>
          <div className={styles.brand}>
            <a
              href={localizedPath(locale, "/")}
              aria-label={t.meta.siteName}
              className={`${styles.brandLogo} ${styles.revealAlpha}`}
            >
              <WordmarkIcon />
            </a>
            <p className={styles.address}>
              {t.footer.addressLines.map((line) => (
                <span key={line} className={styles.addressLineWrap}>
                  <span className={`${styles.addressLine} ${styles.revealLine}`}>
                    {line}
                  </span>
                </span>
              ))}
            </p>
            <div className={`${styles.socials} ${styles.revealAlpha}`}>
              <a
                href={STUDIO_SOCIAL.instagram}
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                className={styles.socialLink}
              >
                <InstagramIcon />
              </a>
              <a
                href={STUDIO_SOCIAL.facebook}
                target="_blank"
                rel="noreferrer"
                aria-label="Facebook"
                className={styles.socialLink}
              >
                <FacebookIcon />
              </a>
            </div>
          </div>

          <div className={styles.columns}>
            <FooterColumn
              title={t.footer.columnStudio}
              links={STUDIO_LINKS}
              labels={linkLabels}
              delay={0}
              locale={locale}
              groupRef={(el) => {
                studioLinksRef.current = el;
              }}
            />
            <FooterServicesBlock
              title={t.footer.columnServices}
              items={t.footer.serviceItems}
              delay={1}
              locale={locale}
              groupRef={(el) => {
                serviceLinksRef.current = el;
              }}
            />
            <FooterColumn
              title={t.footer.columnLegal}
              links={LEGAL_LINKS}
              labels={linkLabels}
              delay={3}
              locale={locale}
              groupRef={(el) => {
                legalLinksRef.current = el;
              }}
            />
          </div>
        </div>

        {/* Bottom row: large claim left, product cards right. */}
        <div
          className={
            FOOTER_RECENT_WORKS_VISIBLE
              ? styles.bottom
              : `${styles.bottom} ${styles.bottomClaimOnly}`
          }
          ref={bottomRef}
        >
          <p className={styles.claim}>
            {claimSegments.map((seg, i) => (
              <Fragment key={seg.key}>
                {i > 0 ? (
                  claimSegments[i - 1]!.lineBreakAfter ? (
                    <br />
                  ) : (
                    " "
                  )
                ) : null}
                <span
                  className={styles.claimWordWrap}
                  data-group={seg.group}
                >
                  <span className={styles.claimWord}>{seg.word}</span>
                </span>
              </Fragment>
            ))}
          </p>

          {FOOTER_RECENT_WORKS_VISIBLE ? (
            <ProductCards
              cards={SHOWCASE_WORK_CARDS}
              eyebrowLabel={t.footer.shopNow}
              className={styles.productCardsBlock}
            />
          ) : null}
        </div>

        <div className={styles.copyright}>
          <span className={styles.revealAlpha}>{t.footer.copyright}</span>
          <span className={styles.revealAlpha}>
            {new Date().getFullYear()}
          </span>
        </div>
      </div>
    </footer>
  );
}

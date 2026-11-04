"use client";

import { motion, useReducedMotion } from "motion/react";
import { MessageCircle } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type MouseEvent,
} from "react";
import { Button } from "@/components/Button";
import { useContactSheet } from "@/components/ContactSheet";
import { useLocale } from "@/i18n/LocaleProvider";
import { localizedPath, stripLocaleFromPath } from "@/i18n/paths";
import { AnimatedLogo } from "./AnimatedLogo";
import { LocaleSwitcher } from "./LocaleSwitcher";
import styles from "./style.module.css";
import { useHeaderScrollBehavior } from "./useHeaderScrollBehavior";

const ease = [0.76, 0, 0.24, 1] as const;
const easeOutQuart = [0.165, 0.84, 0.44, 1] as const;
/** After header entrance — then contact pill expands from icon. */
const CONTACT_EXPAND_DELAY_MS = 520;

type HeaderProps = Readonly<{
  onMenuToggle?: (isOpen: boolean) => void;
  isMenuOpen?: boolean;
  ready?: boolean;
}>;

export function Header({
  onMenuToggle,
  isMenuOpen: controlledOpen,
  ready = true,
}: HeaderProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const isControlled = controlledOpen !== undefined;
  const isMenuOpen = isControlled ? controlledOpen : internalOpen;
  const headerRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const pathname = usePathname();
  const { locale, t } = useLocale();
  const homeHref = localizedPath(locale, "/");
  const { openSheet } = useContactSheet();

  const handleContactOpen = useCallback(() => {
    if (isMenuOpen) {
      if (!isControlled) setInternalOpen(false);
      onMenuToggle?.(false);
    }
    openSheet();
  }, [isControlled, isMenuOpen, onMenuToggle, openSheet]);

  const { mode, isScrolled, isBannerPinned } = useHeaderScrollBehavior(
    isMenuOpen,
    headerRef,
  );
  const isConcealed = mode === "concealed" && !isMenuOpen;
  const surfaceActive = isScrolled && !isMenuOpen;
  const [contactIntroDone, setContactIntroDone] = useState(false);
  const [contactHovered, setContactHovered] = useState(false);

  useEffect(() => {
    if (!ready) {
      setContactIntroDone(false);
      return;
    }
    if (prefersReducedMotion) {
      setContactIntroDone(true);
      return;
    }
    setContactIntroDone(false);
    const id = window.setTimeout(
      () => setContactIntroDone(true),
      CONTACT_EXPAND_DELAY_MS,
    );
    return () => window.clearTimeout(id);
  }, [ready, prefersReducedMotion]);

  const contactPillExpanded =
    contactIntroDone && (!surfaceActive || contactHovered);

  const handleContactHoverStart = useCallback(() => {
    setContactHovered(true);
  }, []);

  const handleContactHoverEnd = useCallback(() => {
    setContactHovered(false);
  }, []);

  const handleMenuClick = useCallback(() => {
    const next = !isMenuOpen;
    if (!isControlled) setInternalOpen(next);
    onMenuToggle?.(next);
  }, [isControlled, isMenuOpen, onMenuToggle]);

  const handleLogoClick = useCallback(
    (event: MouseEvent<HTMLAnchorElement>) => {
      if (!isMenuOpen) return;
      if (!isControlled) setInternalOpen(false);
      onMenuToggle?.(false);
      if (stripLocaleFromPath(pathname) === "/") {
        event.preventDefault();
      }
    },
    [isControlled, isMenuOpen, onMenuToggle, pathname],
  );

  return (
    /* IMPORTANT: the <header> itself MUST NOT carry any `transform`,
       `filter` or `perspective` — and no ancestor in its lineage
       should either. Such properties create a containing block /
       stacking context that prevents `backdrop-filter` on `.surface`
       from sampling the page content behind. The entrance animation
       (translateY + opacity) is therefore applied to an INNER motion
       wrapper, leaving `.surface` with a clean, untransformed parent
       chain right up to <body>. */
    <header
      ref={headerRef}
      className={styles.header}
      data-scrolled={surfaceActive ? "true" : "false"}
      data-banner={mode === "hero" ? "true" : "false"}
      data-pinned={isBannerPinned ? "true" : "false"}
      data-concealed={isConcealed ? "true" : "false"}
    >
      {/* Decorative glass pill — sibling of `.headerInner`, so the
          motion transform on the inner wrapper does not affect the
          surface's backdrop-filter. */}
      <span className={styles.surface} aria-hidden="true" />

      <motion.div
        className={styles.headerInner}
        initial={prefersReducedMotion ? false : { opacity: 0, y: -16 }}
        animate={ready ? { opacity: 1, y: 0 } : { opacity: 0, y: -16 }}
        transition={{ duration: 0.6, delay: 0.1, ease: easeOutQuart }}
      >
        <div className={styles.left}>
          <motion.button
            type="button"
            aria-label={isMenuOpen ? t.header.close : t.header.menu}
            aria-expanded={isMenuOpen}
            aria-controls="site-menu"
            className={styles.menuBtn}
            onClick={handleMenuClick}
          >
            <span className={styles.menuIconSlot} aria-hidden="true">
              <Hamburger isOpen={isMenuOpen} />
            </span>
            <span className={`${styles.menuText} ${styles.reveal}`}>
              <motion.span
                animate={{ y: isMenuOpen ? "-100%" : "0%" }}
                transition={{ duration: 0.45, ease }}
              >
                {t.header.menu}
              </motion.span>
              <motion.span
                animate={{ y: isMenuOpen ? "0%" : "100%" }}
                transition={{ duration: 0.45, ease }}
                aria-hidden={!isMenuOpen}
              >
                {t.header.close}
              </motion.span>
            </span>
          </motion.button>
        </div>

        <div className={styles.center}>
          <Link
            href={homeHref}
            aria-label={t.a11y.homeLink}
            className={styles.logo}
            onClick={handleLogoClick}
          >
            <AnimatedLogo ready={ready} />
          </Link>
        </div>

        <div className={styles.right}>
          <div className={styles.rightInner}>
          <span
            className={styles.contactBtnWrap}
            onMouseEnter={handleContactHoverStart}
            onMouseLeave={handleContactHoverEnd}
          >
            <button
              type="button"
              className={styles.contactIconBtn}
              aria-label={t.header.contact}
              onClick={handleContactOpen}
            >
              <span className={styles.contactIconGlyph} aria-hidden="true">
                <MessageCircle strokeWidth={1.75} width={16} height={16} />
              </span>
            </button>
            <span className={styles.contactBtnDesktop}>
              <Button
                type="button"
                variant="accent"
                size="sm"
                className={styles.contactBtn}
                icon={<MessageCircle strokeWidth={1.75} />}
                ariaLabel={t.header.contact}
                expandFromIcon
                expandGrowLeft
                expandWhen={contactPillExpanded}
                onClick={handleContactOpen}
              >
                {t.header.contact}
              </Button>
            </span>
          </span>
            <LocaleSwitcher />
          </div>
        </div>
      </motion.div>
    </header>
  );
}

/* --------------------------------------------------------------------- */

type HamburgerProps = Readonly<{ isOpen: boolean }>;

function Hamburger({ isOpen }: HamburgerProps) {
  return (
    <span className={styles.hamburger}>
      <motion.span
        className={styles.line}
        animate={
          isOpen
            ? { y: "-50%", rotate: 45 }
            : { y: "calc(-50% - 0.22rem)", rotate: 0 }
        }
        transition={{ duration: 0.35, ease }}
      />
      <motion.span
        className={styles.line}
        animate={
          isOpen
            ? { y: "-50%", rotate: -45 }
            : { y: "calc(-50% + 0.22rem)", rotate: 0 }
        }
        transition={{ duration: 0.35, ease }}
      />
    </span>
  );
}

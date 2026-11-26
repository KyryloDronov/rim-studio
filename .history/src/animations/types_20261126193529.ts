/**
 * Shared animation contracts — timings stay in `constants.ts`;
 * structural types live here for reuse across Hero, Footer, etc.
 */

/** One segment from `splitWords` — stable key for React lists + GSAP stability. */
export type WordSegment = Readonly<{
  word: string;
  key: string;
}>;

/** One glyph from `splitChars` — used for testimonial letter reveals. */
export type CharSegment = Readonly<{
  char: string;
  key: string;
}>;

/**
 * CSS-module class names the Hero intro timeline needs to query scoped nodes.
 * Passed from the component so hashed classes stay correct.
 */
export type HeroIntroClassNames = Readonly<{
  word: string;
  /** Rich banner lede — one block instead of per-word `.word` nodes. */
  ledeReveal: string;
  ctaItem: string;
  trustItem: string;
  serviceRevealItem: string;
  ctaAsideItem: string;
}>;

/** Benefits grid scroll-reveal class names passed from `<BenefitsSection>`. */
export type BenefitsRevealClassNames = Readonly<{
  revealTitle: string;
  revealCardLeft: string;
  revealCardRight: string;
  revealCenter: string;
  revealCardMobile: string;
}>;

/** Footer scroll-reveal class names (CSS modules) passed from `<Footer>`. */
export type FooterRevealClassNames = Readonly<{
  revealAlpha: string;
  revealLine: string;
  revealLink: string;
  claimWord: string;
}>;

/** Loyalty section scroll-reveal class names. */
export type LoyaltyRevealClassNames = Readonly<{
  revealEyebrow: string;
  claimWord: string;
  bodyChar: string;
  ctaItem: string;
  secondaryChar: string;
  secondaryUnderline: string;
}>;

/** Element refs the footer timeline wires for column link staggers. */
export type FooterScrollRefs = Readonly<{
  rootEl: HTMLElement | null;
  topEl: HTMLElement | null;
  bottomEl: HTMLElement | null;
  studioLinks: HTMLDivElement | null;
  serviceLinks: HTMLDivElement | null;
  legalLinks: HTMLDivElement | null;
}>;

/** Showcase scroll-reveal class names (CSS modules) passed from `<ShowcaseSection>`. */
export type ShowcaseRevealClassNames = Readonly<{
  cardReveal: string;
  controlsReveal: string;
}>;

/** Service categories masonry — scroll reveal class names. */
export type CategoriesMasonryRevealClassNames = Readonly<{
  titleReveal: string;
  cardReveal: string;
  controlsReveal: string;
}>;

/** Process expandable carousel scroll reveal. */
export type ProcessRevealClassNames = Readonly<{
  titleReveal: string;
  cardReveal: string;
  controlsReveal: string;
}>;

/** About section scroll reveal. */
export type AboutRevealClassNames = Readonly<{
  introReveal: string;
  founderReveal: string;
  approachReveal: string;
  pillarReveal: string;
  journeyReveal: string;
  summaryReveal: string;
}>;

/** FAQ section scroll-reveal class names. */
export type FaqRevealClassNames = Readonly<{
  headerReveal?: string;
  itemReveal: string;
}>;

/** Before/after section scroll-reveal class names. */
export type BeforeAfterRevealClassNames = Readonly<{
  compareReveal: string;
  thumbReveal: string;
  controlsReveal: string;
  bookingReveal: string;
}>;

/** Resolved DOM buckets for one hero intro run (single query pass). */
export type HeroIntroElements = Readonly<{
  titleWords: NodeListOf<HTMLElement>;
  ledeWords: NodeListOf<HTMLElement>;
  ledeReveal: HTMLElement | null;
  serviceHighlightItems: NodeListOf<HTMLElement>;
  ctaItems: NodeListOf<HTMLElement>;
  ctaAsideItem: HTMLElement | null;
  trustItems: NodeListOf<HTMLElement>;
  recentCardShells: NodeListOf<HTMLElement>;
  recentEyebrow: HTMLElement | null;
  scrollReveal: HTMLElement | null;
}>;

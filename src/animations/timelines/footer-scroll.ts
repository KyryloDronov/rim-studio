import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { FOOTER_CLAIM, FOOTER_SCROLL } from "@/animations/constants";
import type {
  FooterRevealClassNames,
  FooterScrollRefs,
} from "@/animations/types";

function elementsByClass(
  scope: Element | Document,
  className: string,
): HTMLElement[] {
  return Array.from(scope.getElementsByClassName(className)) as HTMLElement[];
}

/** `prefers-reduced-motion`: snap footer reveal targets to their rest state. */
export function setFooterRevealReducedMotion(
  classes: FooterRevealClassNames,
  rootEl?: HTMLElement | null,
): void {
  const scope: Element | Document = rootEl ?? document;
  const c = classes;
  gsap.set(elementsByClass(scope, c.revealAlpha), { autoAlpha: 1 });
  gsap.set(elementsByClass(scope, c.revealLine), { y: "0%", autoAlpha: 1 });
  gsap.set(elementsByClass(scope, c.revealLink), { y: "0%", autoAlpha: 1 });
  gsap.set(elementsByClass(scope, c.claimWord), {
    filter: "blur(0px)",
    x: 0,
    autoAlpha: 1,
  });
}

type ArmedReveal = Readonly<{
  tl: gsap.core.Timeline;
  st: ScrollTrigger;
}>;

/**
 * Re-measure after layout / Lenis / route changes and play if the trigger
 * is already past its start (common after soft nav + late footer mount).
 */
function scheduleFooterScrollTriggerSync(
  entries: ReadonlyArray<ArmedReveal>,
): () => void {
  const sync = () => {
    ScrollTrigger.refresh();
    for (const { tl, st } of entries) {
      if (st.scroll() < st.start) continue;
      if (tl.progress() > 0.01 && !tl.reversed()) continue;
      tl.play(0);
    }
  };

  let raf2 = 0;
  const raf1 = requestAnimationFrame(() => {
    sync();
    raf2 = requestAnimationFrame(sync);
  });
  const t1 = window.setTimeout(sync, 120);
  const t2 = window.setTimeout(sync, 450);
  const t3 = window.setTimeout(sync, 1000);

  const onResize = () => {
    ScrollTrigger.refresh();
  };
  window.addEventListener("resize", onResize, { passive: true });
  window.visualViewport?.addEventListener("resize", onResize);

  return () => {
    cancelAnimationFrame(raf1);
    cancelAnimationFrame(raf2);
    window.clearTimeout(t1);
    window.clearTimeout(t2);
    window.clearTimeout(t3);
    window.removeEventListener("resize", onResize);
    window.visualViewport?.removeEventListener("resize", onResize);
  };
}

/**
 * Run inside `gsap.context(fn, root)` from `<Footer>` — ScrollTriggers and
 * tweens are cleaned up via context revert. Returns an extra cleanup for
 * deferred refresh timers / resize listeners.
 */
export function runFooterScrollReveal(
  refs: FooterScrollRefs,
  classes: FooterRevealClassNames,
  prefersReducedMotion: boolean,
): () => void {
  const { rootEl, topEl, bottomEl, studioLinks, serviceLinks, legalLinks } =
    refs;

  if (prefersReducedMotion) {
    setFooterRevealReducedMotion(classes, rootEl);
    return () => undefined;
  }

  const c = classes;
  const fs = FOOTER_SCROLL;
  const scope: Element | Document = rootEl ?? topEl ?? bottomEl ?? document;

  /* Explicit from-state — don't rely only on CSS modules (race with
     hydration / soft nav / visibility gate on the shell). */
  gsap.set(elementsByClass(scope, c.revealAlpha), { autoAlpha: 0 });
  gsap.set(elementsByClass(scope, c.revealLine), {
    y: "100%",
    autoAlpha: 0,
  });
  gsap.set(elementsByClass(scope, c.revealLink), {
    y: "50%",
    autoAlpha: 0,
  });
  gsap.set(elementsByClass(scope, c.claimWord), {
    filter: "blur(10px)",
    x: -14,
    autoAlpha: 0,
  });

  const armed: ArmedReveal[] = [];

  if (topEl) {
    const alphaEls = elementsByClass(scope, c.revealAlpha);
    const lineEls = elementsByClass(scope, c.revealLine);

    const topTl = gsap.timeline({
      paused: true,
      defaults: { ease: fs.top.defaultsEase },
    });

    if (alphaEls.length) {
      topTl.to(alphaEls, {
        autoAlpha: 1,
        duration: fs.top.revealAlpha.duration,
        stagger: fs.top.revealAlpha.stagger,
      });
    }

    if (lineEls.length) {
      topTl.to(
        lineEls,
        {
          y: "0%",
          autoAlpha: 1,
          duration: fs.top.revealLine.duration,
          stagger: fs.top.revealLine.stagger,
        },
        alphaEls.length ? `-=${fs.top.revealLine.overlapPrev}` : 0,
      );
    }

    const linkGroupRefs = [studioLinks, serviceLinks, legalLinks];
    let linkTweenIndex = 0;
    for (let i = 0; i < linkGroupRefs.length; i++) {
      const group = linkGroupRefs[i];
      if (!group) continue;
      const linkEls = elementsByClass(group, c.revealLink);
      if (!linkEls.length) continue;
      topTl.to(
        linkEls,
        {
          y: "0%",
          autoAlpha: 1,
          duration: fs.top.linkGroups.duration,
          stagger: fs.top.linkGroups.stagger,
          delay: fs.top.linkGroups.columnDelays[i],
        },
        linkTweenIndex > 0 || alphaEls.length || lineEls.length
          ? `-=${fs.top.linkGroups.overlapPrev}`
          : 0,
      );
      linkTweenIndex += 1;
    }

    const topSt = ScrollTrigger.create({
      trigger: topEl,
      start: fs.top.triggerStart,
      invalidateOnRefresh: true,
      onEnter: () => {
        topTl.play();
      },
      onEnterBack: () => {
        topTl.play();
      },
      onLeaveBack: () => {
        topTl.reverse();
      },
    });
    armed.push({ tl: topTl, st: topSt });
  }

  if (bottomEl) {
    const claimWords = elementsByClass(bottomEl, c.claimWord);
    if (claimWords.length) {
      const bottomTl = gsap.timeline({
        paused: true,
        defaults: { ease: fs.bottom.defaultsEase },
      });

      bottomTl.to(claimWords, {
        filter: "blur(0px)",
        x: 0,
        autoAlpha: 1,
        duration: FOOTER_CLAIM.duration,
        stagger: FOOTER_CLAIM.stagger,
        ease: FOOTER_CLAIM.ease,
      });

      const bottomSt = ScrollTrigger.create({
        trigger: bottomEl,
        start: fs.bottom.triggerStart,
        invalidateOnRefresh: true,
        onEnter: () => {
          bottomTl.play();
        },
        onEnterBack: () => {
          bottomTl.play();
        },
        onLeaveBack: () => {
          bottomTl.reverse();
        },
      });
      armed.push({ tl: bottomTl, st: bottomSt });
    }
  }

  if (armed.length === 0) return () => undefined;

  return scheduleFooterScrollTriggerSync(armed);
}

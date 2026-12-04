"use client";
// useParallax — GSAP ScrollTrigger parallax scenes for L'ORÉE.
// Continuous, scroll-linked depth on the image-heavy sections. This layer is
// SEPARATE from the React `Reveal` fades (which handle entrance). It respects
// the site's `data-anim="off"` attribute and prefers-reduced-motion.
import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

// Build all parallax scenes inside a gsap.context for one-call teardown.
// Returns a cleanup fn that reverts every transform + kills the triggers.
function buildParallax() {
  gsap.registerPlugin(ScrollTrigger);

  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const animOff = document.documentElement.getAttribute("data-anim") === "off";

  const ctx = gsap.context(() => {
    if (reduce || animOff) return; // honour motion preferences — no parallax

    const lively = document.documentElement.getAttribute("data-anim") === "lively";
    const k = lively ? 1.35 : 1; // amplitude multiplier per the Motion setting

    const wide = window.innerWidth > 1024; // carousels (<=1024) must not be shifted vertically

    const scrub = (trigger, start, end) => ({
      trigger, start: start || "top bottom", end: end || "bottom top", scrub: true,
    });

    // ——— HERO: background drifts down slower than the page; text lifts & fades ———
    const hero = document.querySelector(".hero");
    if (hero) {
      const media = hero.querySelector(".hero-media");
      if (media) {
        gsap.to(media, { yPercent: 16 * k, ease: "none",
          scrollTrigger: scrub(hero, "top top", "bottom top") });
      }
      const inner = hero.querySelector(".hero-inner");
      if (inner) {
        gsap.to(inner, { yPercent: -22 * k, opacity: 0.25, ease: "none",
          scrollTrigger: scrub(hero, "top top", "bottom top") });
      }
      const scrollCue = hero.querySelector(".hero-scroll");
      if (scrollCue) {
        gsap.to(scrollCue, { opacity: 0, y: 30, ease: "none",
          scrollTrigger: scrub(hero, "top top", "30% top") });
      }
    }

    // ——— INTRO: the manifesto line floats up gently for depth ———
    const introBody = document.querySelector(".intro-body");
    if (introBody) {
      gsap.fromTo(introBody, { yPercent: 9 * k }, { yPercent: -9 * k, ease: "none",
        scrollTrigger: scrub(introBody) });
    }

    // ——— WELLBEING: each photo pans within its frame as the row passes ———
    const imgs = document.querySelectorAll(".well-row .well-img");
    if (wide) imgs.forEach((img) => {
      const row = img.closest(".well-row") || img;
      gsap.fromTo(img, { yPercent: -7 * k }, { yPercent: 7 * k, ease: "none",
        scrollTrigger: scrub(row) });
    });

    // ——— WELLBEING body: text drifts in opposite direction from image ———
    if (wide) document.querySelectorAll(".well-row .well-body").forEach((body) => {
      const row = body.closest(".well-row") || body;
      gsap.fromTo(body, { yPercent: 5 * k }, { yPercent: -5 * k, ease: "none",
        scrollTrigger: scrub(row) });
    });

    // ——— CTA BLOCK: full-bleed image parallax behind the invitation ———
    const cta = document.querySelector(".cta-block");
    if (cta) {
      const bg = cta.querySelector(".cta-bg");
      if (bg) {
        gsap.fromTo(bg, { yPercent: -8 * k }, { yPercent: 8 * k, ease: "none",
          scrollTrigger: scrub(cta) });
      }
      const line = cta.querySelector(".cta-line");
      if (line) {
        gsap.fromTo(line, { yPercent: 8 * k, opacity: 0.6 }, { yPercent: -4 * k, opacity: 1, ease: "none",
          scrollTrigger: { trigger: cta, start: "top bottom", end: "center center", scrub: true } });
      }
    }

    // ——— TREATMENTS: each card lifts slightly as the section scrolls ———
    // A continuous parallax separate from the React entrance reveal — adds
    // depth between cards as you read down the grid.
    if (wide) document.querySelectorAll(".treatments").forEach((sec) => {
      // animate the inner card, never the .treat-cell itself (that one is owned by Reveal)
      const cards = sec.querySelectorAll(".treat-cell .treat-card");
      cards.forEach((card, i) => {
        const depth = (i % 3) - 1; // -1, 0, +1 — alternates direction per col
        if (depth === 0) return;
        gsap.fromTo(card, { yPercent: 6 * k * depth }, { yPercent: -6 * k * depth, ease: "none",
          scrollTrigger: scrub(sec, "top bottom", "bottom top") });
      });
    });

    // (Hours dotted spacer is animated via CSS keyed off .reveal.is-in —
    // more robust than a one-shot ScrollTrigger across language swaps.)

    // ——— FOOTER: the brand block drifts up slightly as the footer enters ———
    const footer = document.querySelector(".site-footer");
    if (footer) {
      const brand = footer.querySelector(".footer-brand");
      if (brand) {
        gsap.fromTo(brand, { yPercent: 6 * k }, { yPercent: -2 * k, ease: "none",
          scrollTrigger: scrub(footer, "top bottom", "center center") });
      }
    }
  });

  // Recalculate positions once images/fonts settle.
  ScrollTrigger.refresh();
  const refresh = () => ScrollTrigger.refresh();
  window.addEventListener("load", refresh);
  const t1 = setTimeout(refresh, 600);
  const t2 = setTimeout(refresh, 1600);

  return function cleanup() {
    clearTimeout(t1); clearTimeout(t2);
    window.removeEventListener("load", refresh);
    ctx.revert();
  };
}

// Rebuilds parallax whenever `deps` change (DOM nodes swap on language/layout
// changes), mirroring a requestAnimationFrame deferral so React has committed.
export function useParallax(deps = []) {
  useEffect(() => {
    let cleanup = null;
    const raf = requestAnimationFrame(() => { cleanup = buildParallax(); });
    return () => { cancelAnimationFrame(raf); if (cleanup) cleanup(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

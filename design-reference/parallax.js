// parallax.js — GSAP ScrollTrigger parallax scenes for L'ORÉE.
// Continuous, scroll-linked depth on the image-heavy sections. This layer is
// SEPARATE from the React `Reveal` fades (which handle entrance). It respects
// the site's `data-anim="off"` tweak and prefers-reduced-motion.
(function () {
  "use strict";

  var hasGSAP = function () {
    return typeof window.gsap !== "undefined" && typeof window.ScrollTrigger !== "undefined";
  };

  // Build all parallax scenes inside a gsap.context for one-call teardown.
  // Returns a cleanup fn that reverts every transform + kills the triggers.
  function buildParallax() {
    if (!hasGSAP()) return function () {};
    var gsap = window.gsap;
    gsap.registerPlugin(window.ScrollTrigger);

    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var animOff = document.documentElement.getAttribute("data-anim") === "off";

    var ctx = gsap.context(function () {
      if (reduce || animOff) return; // honour motion preferences — no parallax

      var lively = document.documentElement.getAttribute("data-anim") === "lively";
      var k = lively ? 1.35 : 1; // amplitude multiplier per the Motion tweak

      var scrub = function (trigger, start, end) {
        return { trigger: trigger, start: start || "top bottom", end: end || "bottom top", scrub: true };
      };

      // ——— HERO: background drifts down slower than the page; text lifts & fades ———
      var hero = document.querySelector(".hero");
      if (hero) {
        var media = hero.querySelector(".hero-media");
        if (media) {
          gsap.to(media, { yPercent: 16 * k, ease: "none",
            scrollTrigger: scrub(hero, "top top", "bottom top") });
        }
        var inner = hero.querySelector(".hero-inner");
        if (inner) {
          gsap.to(inner, { yPercent: -22 * k, opacity: 0.25, ease: "none",
            scrollTrigger: scrub(hero, "top top", "bottom top") });
        }
        var scrollCue = hero.querySelector(".hero-scroll");
        if (scrollCue) {
          gsap.to(scrollCue, { opacity: 0, y: 30, ease: "none",
            scrollTrigger: scrub(hero, "top top", "30% top") });
        }
      }

      // ——— INTRO: the manifesto line floats up gently for depth ———
      var introBody = document.querySelector(".intro-body");
      if (introBody) {
        gsap.fromTo(introBody, { yPercent: 9 * k }, { yPercent: -9 * k, ease: "none",
          scrollTrigger: scrub(introBody) });
      }

      // ——— WELLBEING: each photo pans within its frame as the row passes ———
      var imgs = document.querySelectorAll(".well-row .well-img");
      imgs.forEach(function (img) {
        var row = img.closest(".well-row") || img;
        gsap.fromTo(img, { yPercent: -7 * k }, { yPercent: 7 * k, ease: "none",
          scrollTrigger: scrub(row) });
      });

      // ——— CTA BLOCK: full-bleed image parallax behind the invitation ———
      var cta = document.querySelector(".cta-block");
      if (cta) {
        var bg = cta.querySelector(".cta-bg");
        if (bg) {
          gsap.fromTo(bg, { yPercent: -8 * k }, { yPercent: 8 * k, ease: "none",
            scrollTrigger: scrub(cta) });
        }
      }
    });

    // Recalculate positions once images/fonts settle.
    window.ScrollTrigger.refresh();
    var refresh = function () { window.ScrollTrigger.refresh(); };
    window.addEventListener("load", refresh);
    var t1 = setTimeout(refresh, 600);
    var t2 = setTimeout(refresh, 1600);

    return function cleanup() {
      clearTimeout(t1); clearTimeout(t2);
      window.removeEventListener("load", refresh);
      ctx.revert();
    };
  }

  window.buildParallax = buildParallax;
})();

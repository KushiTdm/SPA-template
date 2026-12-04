"use client";
// App.jsx — root: language, menu, booking, boutique, scroll, parallax.
import { useState, useEffect, useCallback, useRef } from "react";
import { CONTENT } from "@/lib/content";
import { useParallax } from "@/lib/useParallax";
import { Header, MenuOverlay, StickyCTA } from "@/components/Nav";
import { Hero, Intro, TreatmentGrid, MassageMenu, Packs, Wellbeing, CtaBlock, Hours, Footer } from "@/components/Sections";
import { IntroSplash } from "@/components/IntroSplash";
import { BookingModal } from "@/components/BookingModal";
import { BoutiqueModal } from "@/components/BoutiqueModal";

// Static design tokens — the live "Tweaks" panel from the design tool is not
// part of the production app; its default values are baked in here.
const TWEAKS = {
  heroLayout: "center", // "center" | "left"
  cardStyle: "minimal",  // "minimal" | "carded"
};

export default function App() {
  const [lang, setLangState] = useState("fr");
  const setLang = useCallback((l) => {
    setLangState(l);
    try { localStorage.setItem("loree-lang", l); } catch (e) {}
  }, []);

  // restore saved language after mount (avoids SSR/localStorage mismatch)
  useEffect(() => {
    try {
      const saved = localStorage.getItem("loree-lang");
      if (saved === "fr" || saved === "en") setLangState(saved);
    } catch (e) {}
  }, []);

  const [menuOpen, setMenuOpen] = useState(false);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [bookingCat, setBookingCat] = useState(null);
  const [boutiqueOpen, setBoutiqueOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [pastHero, setPastHero] = useState(false);

  const c = CONTENT[lang];

  useEffect(() => {
    let lastY = window.scrollY || 0;
    const root = document.documentElement;
    const onScroll = () => {
      const y = window.scrollY || 0;
      // scroll progress hairline + header that tucks away while reading down
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      root.style.setProperty("--progress", String(Math.min(1, y / max)));
      const down = y > lastY + 4, up = y < lastY - 4;
      if (y < window.innerHeight * 0.6 || up) root.removeAttribute("data-header");
      else if (down) root.setAttribute("data-header", "hidden");
      if (down || up) lastY = y;
      setScrolled(y > 40);
      setPastHero(y > window.innerHeight * 0.82);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // (re)build GSAP parallax scenes; re-run when language changes (DOM nodes swap).
  useParallax([lang]);

  // accepts an optional treatment id; click events (non-string) are ignored
  const openBook = useCallback((id) => { setMenuOpen(false); setBookingCat(typeof id === "string" ? id : null); setBookingOpen(true); }, []);
  const openBoutique = useCallback(() => { setMenuOpen(false); setBoutiqueOpen(true); }, []);

  // Smooth-scroll to a section by id, honoring the sticky header. When the
  // fullscreen menu is open, wait for its close transition before scrolling
  // (otherwise the destination flashes through the closing overlay). We
  // intentionally avoid making this useCallback depend on `menuOpen` to keep
  // the function identity stable across renders — we read the latest value
  // via a ref instead, so MenuOverlay never receives a stale onNav.
  const menuOpenRef = useRef(false);
  useEffect(() => { menuOpenRef.current = menuOpen; }, [menuOpen]);
  const onNav = useCallback((e, id) => {
    if (e && e.preventDefault) e.preventDefault();
    const wasMenuOpen = menuOpenRef.current;
    setMenuOpen(false);
    const go = () => {
      const target = id === "top" ? document.body : document.getElementById(id);
      if (!target) return;
      const top = id === "top" ? 0 : target.getBoundingClientRect().top + window.scrollY - 72;
      // The page already has `html { scroll-behavior: smooth }` globally —
      // omit the JS behavior arg so the CSS rule (which is honored in more
      // environments, including programmatic clicks) takes care of easing.
      window.scrollTo({ top, left: 0 });
    };
    // Wait for the overlay close transition before scrolling so the destination
    // doesn't flash through the closing curtain. 420ms slightly outpaces the
    // 600ms opacity transition — visible enough but doesn't feel sluggish.
    if (wasMenuOpen) window.setTimeout(go, 420); else go();
  }, []);

  return (
    <>
      <IntroSplash lang={lang} />
      <div className="scroll-progress" aria-hidden="true" />
      <Header t={c} lang={lang} setLang={setLang} scrolled={scrolled} overHero={true}
              onMenu={() => setMenuOpen((v) => !v)} menuOpen={menuOpen} onBook={openBook} onNav={onNav} />
      <MenuOverlay open={menuOpen} t={c} onClose={() => setMenuOpen(false)} onBook={openBook} onNav={onNav} />

      <main>
        <Hero t={c} tw={TWEAKS} onBook={openBook} onHours={(e) => onNav(e || { preventDefault: () => {} }, "horaires")} />
        <Intro t={c} onVisit={(e) => onNav(e, "soins")} />
        <TreatmentGrid data={c.soins} tw={TWEAKS} id="soins" onBook={openBook} />
        <MassageMenu t={c} onBook={openBook} />
        <TreatmentGrid data={c.beaute} tw={TWEAKS} id="beaute" onBook={openBook} />
        <Wellbeing t={c} onBook={openBook} onBoutique={openBoutique} />
        <Packs t={c} onBook={openBook} />
        <CtaBlock t={c} onBook={openBook} />
        <Hours t={c} />
        <Footer t={c} onBook={openBook} onBoutique={openBoutique} onNav={onNav} />
      </main>

      <StickyCTA show={pastHero && !bookingOpen && !menuOpen} t={c} onBook={openBook} />
      <BookingModal open={bookingOpen} initialCat={bookingCat} t={c} onClose={() => setBookingOpen(false)} />
      <BoutiqueModal open={boutiqueOpen} t={c} onClose={() => setBoutiqueOpen(false)} />
    </>
  );
}

// app.jsx — root: language, menu, booking, scroll, tweaks.
const { useState, useEffect, useCallback } = React;

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "headingFont": "Bodoni Moda",
  "bodyFont": "Cormorant Garamond",
  "accent": "#B89B6E",
  "heroLayout": "center",
  "cardStyle": "minimal",
  "anim": "subtle",
  "density": "comfortable"
}/*EDITMODE-END*/;

const FONT_STACKS = {
  "Bodoni Moda": "'Bodoni Moda', Georgia, serif",
  "Playfair Display": "'Playfair Display', Georgia, serif",
  "Cormorant Garamond": "'Cormorant Garamond', Georgia, serif",
  "Italiana": "'Italiana', Georgia, serif",
  "EB Garamond": "'EB Garamond', Georgia, serif",
  "Spectral": "'Spectral', Georgia, serif",
};

function App() {
  const [t, setTweak] = useTweaks(TWEAK_DEFAULTS);
  const [lang, setLangState] = useState(() => {
    try { return localStorage.getItem("loree-lang") || "fr"; } catch (e) { return "fr"; }
  });
  const setLang = useCallback((l) => { setLangState(l); try { localStorage.setItem("loree-lang", l); } catch (e) {} }, []);

  const [menuOpen, setMenuOpen] = useState(false);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [boutiqueOpen, setBoutiqueOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [pastHero, setPastHero] = useState(false);

  const c = CONTENT[lang];

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY || 0;
      setScrolled(y > 40);
      setPastHero(y > window.innerHeight * 0.82);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // apply tweaks → root CSS vars + data attrs
  useEffect(() => {
    const r = document.documentElement;
    r.style.setProperty("--font-head", FONT_STACKS[t.headingFont] || FONT_STACKS["Bodoni Moda"]);
    r.style.setProperty("--font-body", FONT_STACKS[t.bodyFont] || FONT_STACKS["Cormorant Garamond"]);
    r.style.setProperty("--accent", t.accent);
    r.setAttribute("data-anim", t.anim);
    r.setAttribute("data-density", t.density);
  }, [t.headingFont, t.bodyFont, t.accent, t.anim, t.density]);

  // (re)build GSAP parallax scenes after React commits the relevant layout.
  // Re-runs when language or any layout/motion tweak changes (DOM nodes swap).
  useEffect(() => {
    let cleanup = null;
    const raf = requestAnimationFrame(() => {
      if (window.buildParallax) cleanup = window.buildParallax();
    });
    return () => { cancelAnimationFrame(raf); if (cleanup) cleanup(); };
  }, [lang, t.heroLayout, t.cardStyle, t.density, t.anim]);

  const openBook = useCallback(() => { setMenuOpen(false); setBookingOpen(true); }, []);
  const openBoutique = useCallback(() => { setMenuOpen(false); setBoutiqueOpen(true); }, []);
  const onNav = useCallback((e, id) => {
    e.preventDefault();
    setMenuOpen(false);
    setTimeout(() => {
      const el = document.getElementById(id);
      if (el) {
        const top = el.getBoundingClientRect().top + window.scrollY - 72;
        window.scrollTo({ top, behavior: "smooth" });
      }
    }, 380);
  }, []);

  return (
    <React.Fragment>
      <Header t={c} lang={lang} setLang={setLang} scrolled={scrolled} overHero={true}
              onMenu={() => setMenuOpen((v) => !v)} menuOpen={menuOpen} onBook={openBook} />
      <MenuOverlay open={menuOpen} t={c} onClose={() => setMenuOpen(false)} onBook={openBook} onNav={onNav} />

      <main>
        <Hero t={c} tw={t} onBook={openBook} onHours={(e) => { const el = document.getElementById("horaires"); if (el) window.scrollTo({ top: el.offsetTop - 60, behavior: "smooth" }); }} />
        <Intro t={c} onVisit={(e) => { e.preventDefault(); const el = document.getElementById("soins"); if (el) window.scrollTo({ top: el.offsetTop - 60, behavior: "smooth" }); }} />
        <TreatmentGrid data={c.soins} tw={t} id="soins" onBook={openBook} />
        <TreatmentGrid data={c.beaute} tw={t} id="beaute" onBook={openBook} />
        <Wellbeing t={c} onBook={openBook} onBoutique={openBoutique} />
        <CtaBlock t={c} onBook={openBook} />
        <Hours t={c} />
        <Footer t={c} onBook={openBook} />
      </main>

      <StickyCTA show={pastHero && !bookingOpen && !menuOpen} t={c} onBook={openBook} />
      <BookingModal open={bookingOpen} t={c} onClose={() => setBookingOpen(false)} />
      <BoutiqueModal open={boutiqueOpen} t={c} onClose={() => setBoutiqueOpen(false)} />

      <TweaksPanel title="Tweaks">
        <TweakSection label={lang === "fr" ? "Typographie" : "Typography"} />
        <TweakSelect label={lang === "fr" ? "Police titres" : "Heading font"} value={t.headingFont}
          options={["Bodoni Moda", "Playfair Display", "Cormorant Garamond", "Italiana"]}
          onChange={(v) => setTweak("headingFont", v)} />
        <TweakSelect label={lang === "fr" ? "Police texte" : "Body font"} value={t.bodyFont}
          options={["Cormorant Garamond", "EB Garamond", "Spectral"]}
          onChange={(v) => setTweak("bodyFont", v)} />

        <TweakSection label={lang === "fr" ? "Couleur" : "Colour"} />
        <TweakColor label={lang === "fr" ? "Accent" : "Accent"} value={t.accent}
          options={["#B89B6E", "#A6694F", "#7E8B6E", "#5E6B82"]}
          onChange={(v) => setTweak("accent", v)} />

        <TweakSection label={lang === "fr" ? "Mise en page" : "Layout"} />
        <TweakRadio label={lang === "fr" ? "Hero" : "Hero"} value={t.heroLayout}
          options={["center", "left"]} onChange={(v) => setTweak("heroLayout", v)} />
        <TweakRadio label={lang === "fr" ? "Cartes soins" : "Treatment cards"} value={t.cardStyle}
          options={["minimal", "carded"]} onChange={(v) => setTweak("cardStyle", v)} />
        <TweakRadio label={lang === "fr" ? "Espacement" : "Spacing"} value={t.density}
          options={["compact", "comfortable", "airy"]} onChange={(v) => setTweak("density", v)} />

        <TweakSection label={lang === "fr" ? "Animations" : "Motion"} />
        <TweakRadio label={lang === "fr" ? "Mouvement" : "Motion"} value={t.anim}
          options={["off", "subtle", "lively"]} onChange={(v) => setTweak("anim", v)} />
      </TweaksPanel>
    </React.Fragment>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);

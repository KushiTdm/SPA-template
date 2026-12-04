"use client";
// Nav.jsx — Header, fullscreen MenuOverlay, LanguageToggle, StickyCTA.
import { useEffect } from "react";
import { Logo, Img, Button } from "@/components/ui";

export function LanguageToggle({ lang, setLang, light }) {
  return (
    <div className={`lang-toggle ${light ? "light" : ""}`} role="group" aria-label="Language">
      <button className={lang === "fr" ? "on" : ""} onClick={() => setLang("fr")}>FR</button>
      <span className="lang-sep">/</span>
      <button className={lang === "en" ? "on" : ""} onClick={() => setLang("en")}>EN</button>
    </div>
  );
}

export function Burger({ open, onClick, light }) {
  return (
    <button className={`burger ${open ? "open" : ""} ${light ? "light" : ""}`} onClick={onClick}
            aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open}>
      <span /><span />
    </button>
  );
}

export function Header({ t, lang, setLang, scrolled, overHero, onMenu, menuOpen, onBook, onNav }) {
  // light = white text/logo (over dark hero, before scroll, and when menu open)
  const light = (overHero && !scrolled) || menuOpen;
  return (
    <header className={`site-header ${scrolled ? "scrolled" : ""} ${menuOpen ? "menu-open" : ""}`}>
      <div className="header-inner">
        <div className="header-left">
          <Logo light={light} onClick={(e) => { if (menuOpen) onMenu(); onNav && onNav(e, "top"); }} />
        </div>
        <div className="header-right">
          <nav className="header-nav">
            {t.nav.map((n) => (
              <a key={n.id} href={`#${n.id}`} className={light ? "light" : ""}
                 onClick={(e) => onNav && onNav(e, n.id)}>{n.label}</a>
            ))}
          </nav>
          <LanguageToggle lang={lang} setLang={setLang} light={light} />
          <button className={`header-book ${light ? "light" : ""}`} onClick={onBook}>{t.cta.reserve}</button>
          <Burger open={menuOpen} onClick={onMenu} light={light} />
        </div>
      </div>
    </header>
  );
}

export function MenuOverlay({ open, t, onClose, onBook, onNav }) {
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);
  return (
    <div className={`menu-overlay ${open ? "open" : ""}`} aria-hidden={!open}>
      <div className="menu-bg"><Img srcKey="candles" alt="" className="menu-bg-img" /></div>
      <div className="menu-content">
        <div className="menu-kicker">{t.menu.heading}</div>
        <nav className="menu-nav">
          {t.nav.map((n, i) => (
            <a key={n.id} href={`#${n.id}`} style={{ "--i": i }}
               onClick={(e) => { onNav(e, n.id); }}>
              <span className="menu-num">{String(i + 1).padStart(2, "0")}</span>
              <span className="menu-link-label">{n.label}</span>
            </a>
          ))}
        </nav>
        <div className="menu-foot">
          <div className="menu-contact">
            <div className="menu-contact-label">{t.menu.contactLabel}</div>
            <div className="menu-contact-lines">
              {t.menu.address.map((l, i) => <div key={i}>{l}</div>)}
              <a href={`tel:${t.menu.phone.replace(/\s/g, "")}`}>{t.menu.phone}</a>
              <a href={`mailto:${t.menu.email}`}>{t.menu.email}</a>
            </div>
          </div>
          <div className="menu-cta">
            <div className="menu-hours">{t.menu.hoursLabel}</div>
            <Button variant="solid" light onClick={() => { onClose(); onBook(); }}>{t.cta.reserve}</Button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function StickyCTA({ show, t, onBook }) {
  return (
    <div className={`sticky-cta ${show ? "show" : ""}`}>
      <button onClick={onBook}>{t.cta.reserve}</button>
    </div>
  );
}

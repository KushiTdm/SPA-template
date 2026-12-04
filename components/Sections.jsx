"use client";
// Sections.jsx — page sections. Receives `t` (content for current lang) and `tw` (tweaks).
import { useState } from "react";
import {
  Img, Reveal, Carousel, SectionTitle, Button, Arrow,
  LogoMark, IconClock, IconLeaf,
} from "@/components/ui";

export function Hero({ t, tw, onBook, onHours }) {
  const left = tw.heroLayout === "left";
  return (
    <section className={`hero ${left ? "hero-left" : "hero-center"}`} id="top">
      <div className="hero-media">
        <Img srcKey="hero" alt="" className="hero-img" position="center 40%" eager />
        <div className="hero-veil" />
      </div>
      <div className="hero-inner">
        <Reveal className="hero-text" delay={120}>
          <div className="hero-supertitle">{t.hero.supertitle}</div>
          <h1 className="hero-title reveal-lines">
            <span className="rl"><i>{t.hero.title[0]}</i></span>
            <span className="rl hero-title-2"><i>{t.hero.title[1]}</i></span>
          </h1>
        </Reveal>
        <Reveal className="hero-card" delay={420}>
          <button className="hero-card-action" onClick={onHours}>
            <span className="hca-icon"><IconClock /></span>
            <span className="hca-text">
              <span className="hca-title">{t.hero.cardHours}</span>
              <span className="hca-sub">{t.hero.cardHoursSub}</span>
            </span>
          </button>
          <span className="hero-card-div" />
          <button className="hero-card-action" onClick={onBook}>
            <span className="hca-icon"><IconLeaf /></span>
            <span className="hca-text">
              <span className="hca-title">{t.hero.cardReserve}</span>
              <span className="hca-sub">{t.hero.cardReserveSub}</span>
            </span>
          </button>
        </Reveal>
      </div>
      <div className="hero-scroll">
        <span className="hero-scroll-label">{t.hero.scroll}</span>
        <span className="hero-scroll-line" />
      </div>
    </section>
  );
}

export function Intro({ t, onVisit }) {
  return (
    <section className="intro">
      <div className="container narrow">
        <Reveal>
          <div className="kicker center">{t.intro.kicker}</div>
          <p className="intro-body">{t.intro.body}</p>
          <div className="intro-cta">
            <Button variant="outline" href="#soins" onClick={onVisit}>{t.cta.visit}</Button>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export function TreatmentGrid({ data, tw, id, onBook }) {
  const carded = tw.cardStyle === "carded";
  return (
    <section className={`treatments ${carded ? "carded" : ""}`} id={id}>
      <div className="container">
        <Reveal><SectionTitle kicker={data.kicker} title={data.title} intro={data.intro} /></Reveal>
        <Carousel className="treat-grid">
          {data.items.map((it, i) => (
            <Reveal key={i} className="treat-cell" delay={i * 110}>
              <button className="treat-card" onClick={() => onBook(it.cat)}>
                {it.img && (
                  <div className="treat-media"><Img srcKey={it.img} alt={it.title} className="treat-img" /></div>
                )}
                <div className="treat-card-top">
                  <h3 className="treat-title">{it.title}</h3>
                  <Arrow className="treat-arrow" />
                </div>
                <p className="treat-desc">{it.desc}</p>
                <span className="treat-rule" />
              </button>
            </Reveal>
          ))}
        </Carousel>
      </div>
    </section>
  );
}

export function MassageMenu({ t, onBook }) {
  const d = t.massages;
  return (
    <section className="menu-massages" id="massages">
      <div className="container">
        <Reveal><SectionTitle kicker={d.kicker} title={d.title} intro={d.intro} /></Reveal>
        <Carousel className="tile-grid">
          {d.items.map((it, i) => (
            <Reveal key={i} className="tile" delay={(i % 3) * 110}>
              <button className="tile-btn" onClick={() => onBook(it.cat)}>
                <div className="tile-media"><Img srcKey={it.img} alt={it.title} className="tile-img" /></div>
                <div className="tile-meta">{it.duration}</div>
                <h3 className="tile-title">{it.title}</h3>
                <p className="tile-desc">{it.desc}</p>
                <span className="tile-link"><span>{d.book}</span><Arrow /></span>
              </button>
            </Reveal>
          ))}
        </Carousel>
      </div>
    </section>
  );
}

export function Packs({ t, onBook }) {
  const d = t.packs;
  return (
    <section className="menu-packs" id="packs">
      <div className="container">
        <Reveal><SectionTitle kicker={d.kicker} title={d.title} intro={d.intro} /></Reveal>
        <Carousel className="tile-grid">
          {d.items.map((it, i) => (
            <Reveal key={i} className="tile" delay={(i % 3) * 110}>
              <button className="tile-btn" onClick={() => onBook(it.cat)}>
                <div className="tile-media"><Img srcKey={it.img} alt={it.title} className="tile-img" /></div>
                <div className="tile-meta">{it.meta}</div>
                <h3 className="tile-title">{it.title}</h3>
                <p className="tile-desc">{it.desc}</p>
                <span className="tile-link"><span>{d.book}</span><Arrow /></span>
              </button>
            </Reveal>
          ))}
        </Carousel>
      </div>
    </section>
  );
}

export function Wellbeing({ t, onBook, onBoutique }) {
  const d = t.bienetre;
  return (
    <section className="wellbeing" id="bienetre">
      <div className="container">
        <Reveal><SectionTitle kicker={d.kicker} title={d.title} /></Reveal>
      </div>
      <Carousel className="well-list">
        {d.items.map((it, i) => {
          const isShop = it.img === "boutique";
          const onClick = isShop ? onBoutique : () => onBook();
          return (
          <div className={`well-row ${i % 2 ? "reverse" : ""}`} key={i}>
            <Reveal className="well-media" delay={60} variant="curtain">
              <Img srcKey={it.img} alt={it.title} className="well-img" />
            </Reveal>
            <Reveal className="well-body" delay={180} variant={i % 2 ? "left" : "right"}>
              <div className="well-tag">{it.tag}</div>
              <h3 className="well-title">{it.title}</h3>
              <p className="well-desc">{it.desc}</p>
              <button className="well-link" onClick={onClick}>
                <span>{it.cta}</span><Arrow />
              </button>
            </Reveal>
          </div>
          );
        })}
      </Carousel>
    </section>
  );
}

export function CtaBlock({ t, onBook }) {
  const d = t.ctaBlock;
  return (
    <section className="cta-block">
      <Img srcKey="interior" alt="" className="cta-bg" position="center 30%" />
      <div className="cta-veil" />
      <div className="container cta-inner">
        <Reveal>
          <div className="kicker center on-dark">{d.kicker}</div>
          <p className="cta-line">{d.line}</p>
          <div className="cta-actions">
            <Button variant="solid" light onClick={onBook}>{t.cta.reserve}</Button>
            <a className="cta-phone" href={`tel:${d.phone.replace(/\s/g, "")}`}>
              <span className="cta-phone-label">{d.phoneLabel}</span>
              <span className="cta-phone-num">{d.phone}</span>
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export function Hours({ t }) {
  const d = t.horaires;
  return (
    <section className="hours" id="horaires">
      <div className="container">
        <Reveal><SectionTitle kicker={d.kicker} title={d.title} /></Reveal>
        <div className="hours-grid">
          {d.rows.map((r, i) => (
            <Reveal key={i} className="hours-row" delay={i * 90}>
              <div className="hours-label">{r.label}</div>
              <div className="hours-dots" />
              <div className="hours-times">
                <span className="ht-time">{r.times}</span>
                <span className="ht-note">{r.note}</span>
              </div>
            </Reveal>
          ))}
        </div>
        <Reveal className="hours-address" delay={120}>
          <div className="kicker">{d.addressLabel}</div>
          <div className="hours-addr-lines">
            {d.address.map((l, i) => <div key={i}>{l}</div>)}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export function Footer({ t, onBook, onBoutique, onNav }) {
  const d = t.footer;
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);

  // Render any link from t.footer.cols: anchor (smooth scroll), action
  // (open modal), or href (mail/external). Falls back to a plain # link.
  const renderLink = (l, j) => {
    if (l.anchor) {
      return (
        <a key={j} href={`#${l.anchor}`}
           onClick={(e) => onNav && onNav(e, l.anchor)}>{l.label}</a>
      );
    }
    if (l.action === "book") {
      return <a key={j} href="#" onClick={(e) => { e.preventDefault(); onBook && onBook(); }}>{l.label}</a>;
    }
    if (l.action === "boutique") {
      return <a key={j} href="#" onClick={(e) => { e.preventDefault(); onBoutique && onBoutique(); }}>{l.label}</a>;
    }
    if (l.href) {
      return (
        <a key={j} href={l.href}
           {...(l.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
          {l.label}
        </a>
      );
    }
    return <a key={j} href="#top">{l.label}</a>;
  };

  return (
    <footer className="site-footer" id="maison">
      <div className="container">
        <div className="footer-top">
          <Reveal className="footer-brand" variant="right">
            <div className="footer-logo"><LogoMark size={30} color="#F7F4EF" /><span>L&apos;ORÉE</span></div>
            <div className="footer-tagline">{d.tagline}</div>
            <form className="footer-news" onSubmit={(e) => { e.preventDefault(); if (email) setSent(true); }}>
              <label className="footer-news-label" htmlFor="footer-news-email">{d.newsletter}</label>
              {sent ? (
                <div className="footer-news-sent">✓ {t.locale === "fr" ? "Merci !" : "Thank you!"}</div>
              ) : (
                <div className="footer-news-row">
                  <input id="footer-news-email" type="email" required autoComplete="email" inputMode="email"
                         placeholder={d.emailPlaceholder}
                         value={email} onChange={(e) => setEmail(e.target.value)} />
                  <button type="submit">{d.newsletterCta}</button>
                </div>
              )}
            </form>
          </Reveal>
          <div className="footer-cols">
            {d.cols.map((c, i) => (
              <Reveal className="footer-col" key={i} delay={i * 110}>
                <div className="footer-col-title">{c.title}</div>
                <ul>{c.links.map((l, j) => <li key={j}>{renderLink(l, j)}</li>)}</ul>
              </Reveal>
            ))}
          </div>
        </div>
        <div className="footer-bottom">
          <span>{d.legal}</span>
          <button className="footer-book" onClick={onBook}>{t.cta.reserve}</button>
        </div>
        <p className="footer-credit">
          {d.credit}{' '}
          <a href="https://neuraweb.fr" target="_blank" rel="noopener noreferrer">Neuraweb</a>
        </p>
      </div>
    </footer>
  );
}

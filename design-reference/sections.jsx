// sections.jsx — page sections. Receives `t` (content for current lang) and `tw` (tweaks).
const { useState, useEffect, useRef } = React;

function Hero({ t, tw, onBook, onHours }) {
  const left = tw.heroLayout === "left";
  return (
    <section className={`hero ${left ? "hero-left" : "hero-center"}`} id="top">
      <div className="hero-media">
        <Img srcKey="hero" alt="" className="hero-img" position="center 40%" />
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

function Intro({ t, onVisit }) {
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

function TreatmentGrid({ data, tw, id, onBook }) {
  const carded = tw.cardStyle === "carded";
  return (
    <section className={`treatments ${carded ? "carded" : ""}`} id={id}>
      <div className="container">
        <Reveal><SectionTitle kicker={data.kicker} title={data.title} intro={data.intro} /></Reveal>
        <div className="treat-grid">
          {data.items.map((it, i) => (
            <Reveal key={i} className="treat-cell" delay={i * 110}>
              <button className="treat-card" onClick={onBook}>
                <div className="treat-card-top">
                  <h3 className="treat-title">{it.title}</h3>
                  <Arrow className="treat-arrow" />
                </div>
                <p className="treat-desc">{it.desc}</p>
                <span className="treat-rule" />
              </button>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function Wellbeing({ t, onBook, onBoutique }) {
  const d = t.bienetre;
  return (
    <section className="wellbeing" id="bienetre">
      <div className="container">
        <Reveal><SectionTitle kicker={d.kicker} title={d.title} /></Reveal>
      </div>
      <div className="well-list">
        {d.items.map((it, i) => {
          const isShop = it.img === "boutique";
          const onClick = isShop ? onBoutique : onBook;
          return (
          <div className={`well-row ${i % 2 ? "reverse" : ""}`} key={i}>
            <Reveal className="well-media" delay={60} variant="blur">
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
      </div>
    </section>
  );
}

function CtaBlock({ t, onBook }) {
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

function Hours({ t }) {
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

function Footer({ t, onBook }) {
  const d = t.footer;
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  return (
    <footer className="site-footer" id="maison">
      <div className="container">
        <div className="footer-top">
          <Reveal className="footer-brand" variant="right">
            <div className="footer-logo"><LogoMark size={30} color="#F7F4EF" /><span>L'ORÉE</span></div>
            <div className="footer-tagline">{d.tagline}</div>
            <form className="footer-news" onSubmit={(e) => { e.preventDefault(); if (email) setSent(true); }}>
              <label className="footer-news-label">{d.newsletter}</label>
              {sent ? (
                <div className="footer-news-sent">✓ {t.locale === "fr" ? "Merci !" : "Thank you!"}</div>
              ) : (
                <div className="footer-news-row">
                  <input type="email" required placeholder={d.emailPlaceholder}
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
                <ul>{c.links.map((l, j) => <li key={j}><a href="#top">{l}</a></li>)}</ul>
              </Reveal>
            ))}
          </div>
        </div>
        <div className="footer-bottom">
          <span>{d.legal}</span>
          <button className="footer-book" onClick={onBook}>{t.cta.reserve}</button>
        </div>
      </div>
    </footer>
  );
}

Object.assign(window, { Hero, Intro, TreatmentGrid, Wellbeing, CtaBlock, Hours, Footer });

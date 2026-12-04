// ui.jsx — shared primitives. Exposes to window at the end.
const { useState, useEffect, useRef } = React;

// ——— Tree / leaf logo mark (minimalist, evokes "l'orée" = forest edge) ———
function LogoMark({ size = 26, color = "currentColor", stroke = 1.4 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none"
         stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M16 29V13" />
      <path d="M16 17c-3.2 0-6-2.4-6-5.6C10 8 13 5 16 5s6 3 6 6.4C22 14.6 19.2 17 16 17Z" />
      <path d="M16 13c0-2.6 1.6-4.8 3.8-5.8M16 16c0-2.2-1.4-4-3.4-4.8" />
    </svg>
  );
}

function Logo({ light = false, onClick }) {
  const c = light ? "#F7F4EF" : "var(--ink)";
  return (
    <a href="#top" onClick={onClick} className="logo" style={{ color: c }}>
      <LogoMark color={c} />
      <span className="logo-word">L'ORÉE</span>
    </a>
  );
}

// ——— Buttons ———
function Button({ children, variant = "outline", onClick, href, light = false, full = false, className = "", ...rest }) {
  const cls = `btn btn-${variant} ${light ? "btn-light" : ""} ${full ? "btn-full" : ""} ${className}`;
  const inner = <span className="btn-label">{children}</span>;
  if (href) return <a href={href} className={cls} onClick={onClick} {...rest}>{inner}</a>;
  return <button type="button" className={cls} onClick={onClick} {...rest}>{inner}</button>;
}

function Arrow({ className = "" }) {
  return (
    <svg className={`arrow ${className}`} width="38" height="10" viewBox="0 0 38 10" fill="none" aria-hidden="true">
      <path d="M0 5h36M32 1l4 4-4 4" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// ——— Section header: kicker + title + separator bar ———
function SectionTitle({ kicker, title, intro, center = true, light = false }) {
  return (
    <div className={`sec-head ${center ? "center" : ""} ${light ? "on-dark" : ""}`}>
      {kicker && <div className="kicker">{kicker}</div>}
      {title && <h2 className="sec-title">{title}</h2>}
      <span className="sec-rule" />
      {intro && <p className="sec-intro">{intro}</p>}
    </div>
  );
}

// ——— Scroll-triggered fade/slide-in (rect-based: robust across environments) ———
function Reveal({ children, delay = 0, variant, as = "div", className = "", style = {} }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);
  const [settled, setSettled] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let done = false;
    let settleTimer = null;
    const reveal = () => {
      if (done) return;
      done = true; setShown(true);
      window.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
      // after the entrance transition would finish, drop the transition so the
      // resting (visible) state is forced even if the compositor never ticked.
      settleTimer = setTimeout(() => setSettled(true), delay + 1300);
    };
    const check = () => {
      if (done) return;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight || document.documentElement.clientHeight;
      if (r.top < vh * 0.92 && r.bottom > 0) reveal();
    };
    const raf = requestAnimationFrame(check);
    window.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
    const safety = setTimeout(reveal, 2400); // never leave content invisible
    return () => {
      cancelAnimationFrame(raf); clearTimeout(safety); clearTimeout(settleTimer);
      window.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
    };
  }, []);
  const Tag = as;
  return (
    <Tag ref={ref} data-rv={variant || undefined}
         className={`reveal ${shown ? "is-in" : ""} ${settled ? "reveal-settled" : ""} ${className}`}
         style={{ "--reveal-delay": `${delay}ms`, ...style }}>
      {children}
    </Tag>
  );
}

// ——— Image with graceful gradient fallback ———
function Img({ srcKey, src, alt = "", className = "", style = {}, position = "center" }) {
  const url = src || (window.IMAGES && window.IMAGES[srcKey]) || "";
  const [failed, setFailed] = useState(false);
  if (failed || !url) {
    return <div className={`img-fallback ${className}`} style={{ background: window.IMG_FALLBACK, ...style }} role="img" aria-label={alt} />;
  }
  return (
    <img src={url} alt={alt} loading="lazy" className={className}
         style={{ objectPosition: position, ...style }}
         onError={() => setFailed(true)} />
  );
}

// ——— Small icons for the hero card ———
function IconClock({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="9" /><path d="M12 7v5l3.5 2" />
    </svg>
  );
}
function IconLeaf({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 4c0 8-5 14-13 14a7 7 0 0 1 0-14c4 0 7-1 9-3" /><path d="M5 19C9 13 13 10 18 8" />
    </svg>
  );
}

Object.assign(window, { LogoMark, Logo, Button, Arrow, SectionTitle, Reveal, Img, IconClock, IconLeaf });

"use client";
// ui.jsx — shared primitives.
import { useState, useEffect, useRef } from "react";
import { IMAGES, IMG_FALLBACK } from "@/lib/content";

// ——— Tree / leaf logo mark (minimalist, evokes "l'orée" = forest edge) ———
export function LogoMark({ size = 26, color = "currentColor", stroke = 1.4 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none"
         stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M16 29V13" />
      <path d="M16 17c-3.2 0-6-2.4-6-5.6C10 8 13 5 16 5s6 3 6 6.4C22 14.6 19.2 17 16 17Z" />
      <path d="M16 13c0-2.6 1.6-4.8 3.8-5.8M16 16c0-2.2-1.4-4-3.4-4.8" />
    </svg>
  );
}

export function Logo({ light = false, onClick }) {
  const c = light ? "#F7F4EF" : "var(--ink)";
  return (
    <a href="#top" onClick={onClick} className="logo" style={{ color: c }}>
      <LogoMark color={c} />
      <span className="logo-word">L&apos;ORÉE</span>
    </a>
  );
}

// ——— Buttons ———
export function Button({ children, variant = "outline", onClick, href, light = false, full = false, className = "", ...rest }) {
  const cls = `btn btn-${variant} ${light ? "btn-light" : ""} ${full ? "btn-full" : ""} ${className}`;
  const inner = <span className="btn-label">{children}</span>;
  if (href) return <a href={href} className={cls} onClick={onClick} {...rest}>{inner}</a>;
  return <button type="button" className={cls} onClick={onClick} {...rest}>{inner}</button>;
}

export function Arrow({ className = "" }) {
  return (
    <svg className={`arrow ${className}`} width="38" height="10" viewBox="0 0 38 10" fill="none" aria-hidden="true">
      <path d="M0 5h36M32 1l4 4-4 4" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// ——— Section header: kicker + title + separator bar ———
export function SectionTitle({ kicker, title, intro, center = true, light = false }) {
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
export function Reveal({ children, delay = 0, variant, as = "div", className = "", style = {} }) {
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
    const held = () => document.documentElement.classList.contains("intro-playing");
    const check = () => {
      if (done || held()) return; // opening film still playing: wait for it
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight || document.documentElement.clientHeight;
      if (r.top < vh * 0.92 && r.bottom > 0) reveal();
    };
    const raf = requestAnimationFrame(check);
    window.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
    // Fallback for environments where scroll events never fire: only ever force-reveal
    // an element that is actually near the viewport — never the whole page, otherwise
    // the scroll-triggered entrances would already be spent before the visitor gets there.
    const nearView = () => {
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight || document.documentElement.clientHeight;
      return r.top < vh * 1.2 && r.bottom > -vh * 0.2;
    };
    const onIntroDone = () => { check(); setTimeout(() => { if (!done && nearView()) reveal(); }, 2400); };
    window.addEventListener("intro-done", onIntroDone);
    const safety = setTimeout(() => { if (!held() && nearView()) reveal(); }, 2400);
    return () => {
      cancelAnimationFrame(raf); clearTimeout(safety); clearTimeout(settleTimer);
      window.removeEventListener("intro-done", onIntroDone);
      window.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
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

// ——— Carousel: CSS grid on desktop, scroll-snap swipe track on tablet/phone ———
// (the switch is pure CSS, see .carousel-track in globals.css). Tracks the
// active slide for the progress bar, arrows and the "active" emphasis.
export function Carousel({ className = "", children }) {
  const ref = useRef(null);
  const [idx, setIdx] = useState(0);
  const [count, setCount] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const kids = Array.from(el.children);
      setCount(kids.length);
      if (el.scrollWidth <= el.clientWidth + 2) { kids.forEach((k) => k.removeAttribute("data-active")); setIdx(0); return; }
      const pad = parseFloat(getComputedStyle(el).paddingLeft) || 0;
      let best = 0, bd = Infinity;
      kids.forEach((k, i) => {
        const d = Math.abs(k.offsetLeft - el.scrollLeft - pad);
        if (d < bd) { bd = d; best = i; }
      });
      if (el.scrollLeft >= el.scrollWidth - el.clientWidth - 2) best = kids.length - 1;
      kids.forEach((k, i) => (i === best ? k.setAttribute("data-active", "1") : k.removeAttribute("data-active")));
      setIdx(best);
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    const t = setTimeout(update, 400);
    el.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      clearTimeout(t); if (raf) cancelAnimationFrame(raf);
      el.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const go = (dir) => {
    const el = ref.current;
    if (!el) return;
    const kids = Array.from(el.children);
    const t = Math.max(0, Math.min(kids.length - 1, idx + dir));
    const pad = parseFloat(getComputedStyle(el).paddingLeft) || 0;
    el.scrollTo({ left: kids[t].offsetLeft - pad, behavior: "smooth" });
  };
  const pad2 = (n) => String(n).padStart(2, "0");

  return (
    <div className="carousel">
      <div ref={ref} className={`carousel-track ${className}`}>{children}</div>
      {count > 1 && (
        <div className="carousel-ui">
          <button type="button" className="carousel-arrow" onClick={() => go(-1)} disabled={idx === 0} aria-label="Previous">
            <svg width="18" height="12" viewBox="0 0 18 12" fill="none" stroke="currentColor" strokeWidth="1.2"><path d="M17 6H1M5.5 1.5 1 6l4.5 4.5" /></svg>
          </button>
          <div className="carousel-bar"><span style={{ transform: `scaleX(${(idx + 1) / count})` }} /></div>
          <span className="carousel-count">{pad2(idx + 1)} / {pad2(count)}</span>
          <button type="button" className="carousel-arrow" onClick={() => go(1)} disabled={idx === count - 1} aria-label="Next">
            <svg width="18" height="12" viewBox="0 0 18 12" fill="none" stroke="currentColor" strokeWidth="1.2"><path d="M1 6h16M12.5 1.5 17 6l-4.5 4.5" /></svg>
          </button>
        </div>
      )}
    </div>
  );
}

// ——— Image with graceful gradient fallback ———
export function Img({ srcKey, src, alt = "", className = "", style = {}, position = "center", eager = false }) {
  const url = src || (IMAGES && IMAGES[srcKey]) || "";
  const [failed, setFailed] = useState(false);
  if (failed || !url) {
    return <div className={`img-fallback ${className}`} style={{ background: IMG_FALLBACK, ...style }} role="img" aria-label={alt} />;
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={url} alt={alt} loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : undefined} className={className}
         style={{ objectPosition: position, ...style }}
         onError={() => setFailed(true)} />
  );
}

// ——— Small icons for the hero card ———
export function IconClock({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="9" /><path d="M12 7v5l3.5 2" />
    </svg>
  );
}
export function IconLeaf({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 4c0 8-5 14-13 14a7 7 0 0 1 0-14c4 0 7-1 9-3" /><path d="M5 19C9 13 13 10 18 8" />
    </svg>
  );
}

"use client";
// BookingModal.jsx — multi-step reservation modal.
import { useState, useEffect } from "react";
import { Img, Button, LogoMark } from "@/components/ui";
import { createRdv, rdvError } from "@/lib/rdv";

// Réservation réelle sur la base de démonstration NeuraWeb (admin : /admin/).
const rdv = createRdv("loree-spa");
const iso = (d) => `${d.y}-${String(d.m + 1).padStart(2, "0")}-${String(d.d).padStart(2, "0")}`;

function Calendar({ b, value, onPick }) {
  const today = new Date();
  const [view, setView] = useState({ y: today.getFullYear(), m: today.getMonth() });
  const first = new Date(view.y, view.m, 1);
  const startDow = (first.getDay() + 6) % 7; // Mon=0
  const daysInMonth = new Date(view.y, view.m + 1, 0).getDate();
  const cells = [];
  for (let i = 0; i < startDow; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  const isPast = (d) => new Date(view.y, view.m, d) < new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const sel = value;
  const canPrev = view.y > today.getFullYear() || (view.y === today.getFullYear() && view.m > today.getMonth());

  return (
    <div className="cal">
      <div className="cal-head">
        <button className="cal-nav" disabled={!canPrev}
          onClick={() => setView((v) => ({ ...v, ...(v.m === 0 ? { y: v.y - 1, m: 11 } : { m: v.m - 1 }) }))}>‹</button>
        <span className="cal-month">{b.months[view.m]} {view.y}</span>
        <button className="cal-nav"
          onClick={() => setView((v) => ({ ...v, ...(v.m === 11 ? { y: v.y + 1, m: 0 } : { m: v.m + 1 }) }))}>›</button>
      </div>
      <div className="cal-dow">{b.days.map((d, i) => <span key={i}>{d}</span>)}</div>
      <div className="cal-grid">
        {cells.map((d, i) => {
          if (!d) return <span key={i} className="cal-cell empty" />;
          const past = isPast(d);
          const selected = sel && sel.y === view.y && sel.m === view.m && sel.d === d;
          return (
            <button key={i} className={`cal-cell ${past ? "past" : ""} ${selected ? "sel" : ""}`}
              disabled={past} onClick={() => onPick({ y: view.y, m: view.m, d, label: `${d} ${b.months[view.m]} ${view.y}` })}>
              {d}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function BookingModal({ open, t, onClose, initialCat = null }) {
  const b = t.booking;
  const lang = b.stepLabels.close === "Close" ? "en" : "fr";
  const [catalog, setCatalog] = useState(null);   // prestations de l'API ; null = injoignable
  const [slots, setSlots] = useState(null);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(null);
  const [step, setStep] = useState(0);
  const [cat, setCat] = useState(null);
  const [date, setDate] = useState(null);
  const [time, setTime] = useState(null);
  const [form, setForm] = useState({ name: "", email: "", phone: "", notes: "" });

  useEffect(() => {
    if (open) { setStep(initialCat ? 1 : 0); setCat(initialCat); setDate(null); setTime(null); setForm({ name: "", email: "", phone: "", notes: "" }); setError(""); setDone(null);
      rdv.services(lang).then(setCatalog).catch(() => setCatalog(null)); }
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // follow the *visible* viewport (iOS toolbars / keyboard) so the footer buttons never sit off-screen
  useEffect(() => {
    if (!open) return;
    const vv = window.visualViewport;
    const set = () => document.documentElement.style.setProperty("--vvh", `${Math.round(vv ? vv.height : window.innerHeight)}px`);
    set();
    (vv || window).addEventListener("resize", set);
    return () => { (vv || window).removeEventListener("resize", set); document.documentElement.style.removeProperty("--vvh"); };
  }, [open]);

  useEffect(() => {
    const onKey = (e) => { if (e.key === "Escape" && open) onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  // Prix, durées et visibilité viennent de l'admin ; texte du site si l'API ne répond pas.
  const categories = !catalog ? b.categories : b.categories
    .filter((c) => catalog.some((i) => i.slug === c.id))
    .map((c) => { const i = catalog.find((x) => x.slug === c.id); return { ...c, name: i.name || c.name, price: `${i.price} €`, duration: `${i.duration_min} min` }; });

  const loadSlots = () => {
    if (!cat || !date) return;
    setSlots(null);
    rdv.slots(cat, iso(date)).then(setSlots).catch(() => setSlots([]));
  };
  useEffect(loadSlots, [cat, date]); // eslint-disable-line react-hooks/exhaustive-deps

  const canNext = (step === 0 && cat) || (step === 1 && date && time) || (step === 2 && form.name && /.+@.+\..+/.test(form.email));
  const catObj = categories.find((c) => c.id === cat);

  const next = async () => {
    if (!canNext || sending) return;
    if (step < 2) return setStep(step + 1);
    setSending(true); setError("");
    try {
      setDone(await rdv.book({ item: cat, date: iso(date), time, name: form.name, email: form.email, phone: form.phone || undefined, notes: form.notes || undefined, locale: lang }));
      setStep(3);
    } catch (e) {
      setError(rdvError(e, lang));
      if (e.code === "slot_slot_taken") { setTime(null); setStep(1); loadSlots(); }
    } finally { setSending(false); }
  };
  const back = () => setStep((s) => Math.max(s - 1, 0));

  return (
    <div className={`bk-scrim ${open ? "open" : ""}`} onClick={onClose} aria-hidden={!open}>
      <div className="bk-modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label={b.title}>
        <aside className="bk-aside">
          <Img srcKey="massage" alt="" className="bk-aside-img" />
          <div className="bk-aside-veil" />
          <div className="bk-aside-content">
            <div className="bk-aside-logo"><LogoMark size={26} color="#F7F4EF" /><span>L&apos;ORÉE</span></div>
            <div className="bk-aside-title">{b.title}</div>
            <ol className="bk-steps">
              {b.steps.map((s, i) => (
                <li key={i} className={`${i === step ? "on" : ""} ${i < step ? "done" : ""}`}>
                  <span className="bk-step-num">{i < step ? "✓" : String(i + 1).padStart(2, "0")}</span>
                  <span className="bk-step-label">{s}</span>
                </li>
              ))}
            </ol>
          </div>
        </aside>

        <div className="bk-main">
          <button className="bk-close" onClick={onClose} aria-label={b.stepLabels.close}>×</button>

          <div className="bk-body">
            {step === 0 && (
              <div className="bk-pane">
                <h3 className="bk-h">{b.steps[0]}</h3>
                {Object.keys(b.groups).map((g) => (
                  <div className="bk-group" key={g}>
                    <div className="bk-group-label">{b.groups[g]}</div>
                    <div className="bk-cats">
                      {categories.filter((c) => c.group === g).map((c) => (
                        <button key={c.id} className={`bk-cat ${cat === c.id ? "sel" : ""}`} onClick={() => setCat(c.id)}>
                          <span className="bk-cat-name">{c.name}</span>
                          <span className="bk-cat-meta"><span>{c.duration}</span><span className="bk-cat-price">{c.price}</span></span>
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {step === 1 && (
              <div className="bk-pane bk-pane-2col">
                <div>
                  <h3 className="bk-h">{b.pickDate}</h3>
                  {catObj && <div className="bk-chosen">{catObj.name} · {catObj.duration}</div>}
                  <Calendar b={b} value={date} onPick={(d) => { setDate(d); setTime(null); }} />
                </div>
                <div className={`bk-times ${date ? "" : "disabled"}`}>
                  <div className="bk-times-label">{b.timesLabel}</div>
                  <div className="bk-times-grid">
                    {!date && b.times.map((tm) => <button key={tm} className="bk-time" disabled>{tm}</button>)}
                    {date && slots === null && <span className="bk-note">…</span>}
                    {date && slots && !slots.some((s) => s.free) && <span className="bk-note">{lang === "en" ? "No time available that day." : "Aucun horaire disponible ce jour."}</span>}
                    {date && slots && slots.filter((s) => s.free).map((s) => (
                      <button key={s.time} className={`bk-time ${time === s.time ? "sel" : ""}`}
                        onClick={() => setTime(s.time)}>{s.time}</button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="bk-pane">
                <h3 className="bk-h">{b.steps[2]}</h3>
                <div className="bk-form">
                  <label className="bk-field"><span>{b.fields.name}</span>
                    <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
                  <div className="bk-field-row">
                    <label className="bk-field"><span>{b.fields.email}</span>
                      <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
                    <label className="bk-field"><span>{b.fields.phone}</span>
                      <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></label>
                  </div>
                  <label className="bk-field"><span>{b.fields.notes}</span>
                    <textarea rows="3" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></label>
                  <p className="bk-note">{lang === "en" ? "NeuraWeb demo: your booking reaches the spa's admin app. Do not enter real data; everything is erased within an hour." : "Démo NeuraWeb : votre réservation arrive dans l'application de gestion. N'entrez pas de données réelles, tout est effacé sous 1 h."}</p>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="bk-pane bk-confirm">
                <div className="bk-check"><svg width="44" height="44" viewBox="0 0 44 44" fill="none"><circle cx="22" cy="22" r="21" stroke="currentColor" strokeWidth="1"/><path d="M14 22.5l5.5 5.5L30 16.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/></svg></div>
                <h3 className="bk-h center">{b.confirmTitle}</h3>
                <p className="bk-confirm-body">{lang === "en" ? "Your time is reserved. Reference" : "Votre créneau est réservé. Référence"} <strong>{done?.reference}</strong></p>
                <div className="bk-summary">
                  <div className="bk-summary-label">{b.summaryLabel}</div>
                  <dl>
                    <div><dt>{b.steps[0]}</dt><dd>{catObj ? catObj.name : "—"}</dd></div>
                    <div><dt>{b.steps[1]}</dt><dd>{date ? date.label : "—"} · {time || "—"}</dd></div>
                    <div><dt>{b.fields.name}</dt><dd>{form.name || "—"}</dd></div>
                  </dl>
                </div>
              </div>
            )}
          </div>

          <div className="bk-foot">
            {step > 0 && step < 3 && <button className="bk-back" onClick={back}>{b.stepLabels.back}</button>}
            {error && <p className="bk-note bk-error" role="alert">{error}</p>}
            <div className="bk-foot-spacer" />
            {step < 2 && <Button variant="solid" onClick={next} className={canNext ? "" : "is-disabled"}>{b.stepLabels.next}</Button>}
            {step === 2 && <Button variant="solid" onClick={next} className={canNext ? "" : "is-disabled"}>{sending ? "…" : b.stepLabels.confirm}</Button>}
            {step === 3 && <Button variant="solid" onClick={onClose}>{b.stepLabels.close}</Button>}
          </div>
        </div>
      </div>
    </div>
  );
}

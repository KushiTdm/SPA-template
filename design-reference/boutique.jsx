// boutique.jsx — "La Boutique": skincare shop overlay with a live cart.
// Opened from the Wellbeing "boutique" card. Bilingual via `t`.
const { useState, useEffect, useMemo } = React;

function BoutiqueModal({ open, t, onClose }) {
  const d = t.boutiqueShop;
  const [cart, setCart] = useState({});      // id -> qty
  const [stage, setStage] = useState("shop"); // shop | done
  const [pulse, setPulse] = useState(null);   // id just added (for feedback)
  const [cartOpen, setCartOpen] = useState(false); // mobile drawer
  const [settled, setSettled] = useState(false);   // safety: force visible after entrance

  // lock page scroll while open; reset stage on close
  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
      setSettled(false);
      // after the staggered entrance would finish, force the resting (visible)
      // state — protects against a throttled compositor never ticking the fade.
      const st = setTimeout(() => setSettled(true), 1400);
      return () => clearTimeout(st);
    } else {
      document.body.style.overflow = "";
      const tm = setTimeout(() => { setStage("shop"); setCartOpen(false); }, 420);
      return () => clearTimeout(tm);
    }
  }, [open]);

  useEffect(() => {
    const onKey = (e) => { if (e.key === "Escape" && open) onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const items = d.items;
  const add = (id) => {
    setCart((c) => ({ ...c, [id]: (c[id] || 0) + 1 }));
    setPulse(id);
    setTimeout(() => setPulse((p) => (p === id ? null : p)), 1100);
  };
  const inc = (id) => setCart((c) => ({ ...c, [id]: (c[id] || 0) + 1 }));
  const dec = (id) => setCart((c) => {
    const n = (c[id] || 0) - 1; const nc = { ...c };
    if (n <= 0) delete nc[id]; else nc[id] = n; return nc;
  });

  const lines = useMemo(
    () => items.filter((it) => cart[it.id] > 0).map((it) => ({ ...it, qty: cart[it.id], total: it.price * cart[it.id] })),
    [cart, items]
  );
  const count = lines.reduce((s, l) => s + l.qty, 0);
  const subtotal = lines.reduce((s, l) => s + l.total, 0);
  const euro = (n) => `${n} €`;

  const cartPanel = (
    <aside className={`shop-cart ${cartOpen ? "open" : ""}`}>
      <div className="shop-cart-head">
        <span className="shop-cart-title">{d.cartTitle}</span>
        {count > 0 && <span className="shop-cart-count">{count}</span>}
        <button className="shop-cart-collapse" onClick={() => setCartOpen(false)} aria-label="×">×</button>
      </div>

      {stage === "done" ? (
        <div className="shop-done">
          <span className="shop-done-check"><IconCheck /></span>
          <h3 className="shop-done-title">{d.confirmTitle}</h3>
          <p className="shop-done-body">{d.confirmBody}</p>
          <Button variant="solid" onClick={() => { setCart({}); setStage("shop"); }}>{d.backToShop}</Button>
        </div>
      ) : lines.length === 0 ? (
        <div className="shop-cart-empty">
          <span className="shop-cart-empty-mark"><IconBag /></span>
          <p className="shop-cart-empty-t">{d.cartEmpty}</p>
          <p className="shop-cart-empty-h">{d.cartHint}</p>
        </div>
      ) : (
        <React.Fragment>
          <div className="shop-cart-lines">
            {lines.map((l) => (
              <div className="shop-line" key={l.id}>
                <div className="shop-line-thumb"><Img srcKey={l.img} alt={l.name} /></div>
                <div className="shop-line-mid">
                  <div className="shop-line-name">{l.name}</div>
                  <div className="shop-line-vol">{l.volume}</div>
                  <div className="shop-qty">
                    <button onClick={() => dec(l.id)} aria-label="−">−</button>
                    <span>{l.qty}</span>
                    <button onClick={() => inc(l.id)} aria-label="+">+</button>
                  </div>
                </div>
                <div className="shop-line-price">{euro(l.total)}</div>
              </div>
            ))}
          </div>
          <div className="shop-cart-foot">
            <div className="shop-subtotal">
              <span>{d.subtotal}</span>
              <span className="shop-subtotal-val">{euro(subtotal)}</span>
            </div>
            <div className="shop-ship">{subtotal >= 120 ? d.shipping : d.vatNote}</div>
            <Button variant="solid" full onClick={() => setStage("done")}>{d.checkout}</Button>
          </div>
        </React.Fragment>
      )}
    </aside>
  );

  return (
    <div className={`shop-scrim ${open ? "open" : ""} ${settled ? "settled" : ""}`} aria-hidden={!open} role="dialog">
      <button className="shop-close" onClick={onClose} aria-label="Fermer">
        <span>{stage === "done" ? d.continue : d.continue}</span>
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M2 2l12 12M14 2L2 14" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" /></svg>
      </button>

      <div className="shop-catalog">
        <div className="shop-head">
          <div className="kicker">{d.kicker}</div>
          <h2 className="shop-title">{d.title}</h2>
          <span className="sec-rule" />
          <p className="shop-intro">{d.intro}</p>
        </div>

        <div className="shop-grid">
          {items.map((it) => (
            <article className="shop-card" key={it.id}>
              <div className="shop-card-media">
                <Img srcKey={it.img} alt={it.name} className="shop-card-img" />
                <span className="shop-card-cat">{it.cat}</span>
              </div>
              <div className="shop-card-body">
                <div className="shop-card-row">
                  <h3 className="shop-card-name">{it.name}</h3>
                  <span className="shop-card-price">{euro(it.price)}</span>
                </div>
                <div className="shop-card-vol">{it.volume}</div>
                <p className="shop-card-desc">{it.desc}</p>
                <button className={`shop-add ${pulse === it.id ? "added" : ""}`} onClick={() => add(it.id)}>
                  <span className="shop-add-label">{pulse === it.id ? d.added : d.add}</span>
                  <span className="shop-add-mark">{pulse === it.id ? "✓" : "+"}</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>

      {cartPanel}

      {/* mobile floating cart toggle */}
      <button className={`shop-cart-fab ${count > 0 ? "show" : ""}`} onClick={() => setCartOpen(true)}>
        <IconBag />
        <span>{d.panier}</span>
        {count > 0 && <span className="shop-fab-count">{count}</span>}
      </button>
    </div>
  );
}

function IconBag({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 8h12l-1 12H7L6 8Z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" />
    </svg>
  );
}
function IconCheck({ size = 30 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="16" cy="16" r="14" opacity=".35" /><path d="M10 16.5l4 4 8-9" />
    </svg>
  );
}

Object.assign(window, { BoutiqueModal });

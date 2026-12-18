"use client";

// Panel de control del diseño de la tienda.
// Cada cambio se guarda como BORRADOR y se ve al instante en la vista previa; "Publicar" lo pasa a la tienda.
import { useEffect, useRef, useState } from "react";
import { siteUrl } from "@/lib/cart-link";
import { asset, productPhotos } from "@/lib/photos";
import {
  DEFAULT_CONFIG, DRAFT_KEY, LIVE_KEY, readConfig, SECTION_NAMES, type SiteConfig,
} from "@/lib/site-config";
import { PRODUCTS } from "@/lib/store";

type Tab = "colores" | "anuncios" | "portada" | "secciones" | "beneficios";
const TABS: { id: Tab; label: string; hint: string }[] = [
  { id: "portada", label: "Portada", hint: "Título, texto, botones y foto principal" },
  { id: "secciones", label: "Secciones", hint: "Qué bloques se ven y en qué orden" },
  { id: "colores", label: "Colores", hint: "La paleta de toda la tienda" },
  { id: "anuncios", label: "Barra de anuncios", hint: "Los mensajes de la franja superior" },
  { id: "beneficios", label: "Beneficios", hint: "Cuotas, envío gratis, packaging…" },
];

const PALETTES: { name: string; colors: SiteConfig["colors"] }[] = [
  { name: "Original Lino Jaz", colors: DEFAULT_CONFIG.colors },
  { name: "Lino claro", colors: { fondo: "#f7f4ee", principal: "#5b6150", acento: "#9a5a3c", texto: "#2d2620", destacado: "#5b6150" } },
  { name: "Tierra", colors: { fondo: "#ebe2d6", principal: "#4e3829", acento: "#80412a", texto: "#2d2620", destacado: "#4e3829" } },
  { name: "Navidad", colors: { fondo: "#f0ede2", principal: "#2f3a2a", acento: "#8b2f23", texto: "#2d2620", destacado: "#5c1f18" } },
];

const COLOR_NAMES: { key: keyof SiteConfig["colors"]; label: string; hint: string }[] = [
  { key: "fondo", label: "Fondo", hint: "El color de base de las páginas" },
  { key: "principal", label: "Principal", hint: "Barra de anuncios, HABIT., detalles" },
  { key: "acento", label: "Botones de compra", hint: "Agregar al carrito, Comprar ahora" },
  { key: "texto", label: "Texto", hint: "Títulos y párrafos" },
  { key: "destacado", label: "Bloque destacado", hint: "Fondo del producto destacado de la portada" },
];

const LINKS = [
  { href: "/tienda", label: "Toda la tienda" }, { href: "/habit/test", label: "Test de aromas" }, { href: "/habit", label: "HABIT." },
  { href: "/categoria/aromas", label: "Aromas" }, { href: "/categoria/gift-sets", label: "Gift sets" }, { href: "/categoria/textiles", label: "Textiles" },
  { href: "/categoria/cesteria-nordica", label: "Cestería nórdica" }, { href: "/categoria/navidad", label: "Navidad" }, { href: "/pagina/guia-de-aromas", label: "Guía de aromas" },
];

const ALL_PHOTOS = PRODUCTS.flatMap((p) => productPhotos(p.id).map((src) => ({ src, path: src.slice(src.indexOf("/fotos/")), name: p.name })));

function Text({ label, value, onChange, area, hint, max }: { label: string; value: string; onChange: (v: string) => void; area?: boolean; hint?: string; max?: number }) {
  return (
    <label className="adm-field">
      <span>{label}</span>
      {area ? <textarea rows={3} value={value} maxLength={max} onChange={(e) => onChange(e.target.value)} /> : <input value={value} maxLength={max} onChange={(e) => onChange(e.target.value)} />}
      {(hint || max) && <small>{hint}{max ? `${hint ? " · " : ""}${value.length}/${max}` : ""}</small>}
    </label>
  );
}

function LinkSelect({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <label className="adm-field">
      <span>Lleva a</span>
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {LINKS.map((l) => <option key={l.href} value={l.href}>{l.label}</option>)}
        {!LINKS.some((l) => l.href === value) && <option value={value}>{value}</option>}
      </select>
    </label>
  );
}

function PhotoPicker({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="adm-field">
      <span>Foto</span>
      <div className="adm-photo-current">
        {value && <img src={asset(value)} alt="" />}
        <button type="button" className="adm-btn" onClick={() => setOpen(!open)}>{open ? "Cerrar" : "Cambiar foto"}</button>
      </div>
      {open && (
        <div className="adm-photos">
          {ALL_PHOTOS.map((p) => (
            <button key={p.path} type="button" title={p.name} className={p.path === value ? "on" : ""} onClick={() => { onChange(p.path); setOpen(false); }}>
              <img src={p.src} alt={p.name} loading="lazy" />
            </button>
          ))}
        </div>
      )}
      <small>En la tienda real vas a poder subir fotos nuevas desde acá.</small>
    </div>
  );
}

export default function AdminPanel() {
  const [cfg, setCfg] = useState<SiteConfig>(DEFAULT_CONFIG);
  const [live, setLive] = useState<string>("");
  const [tab, setTab] = useState<Tab>("portada");
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");
  const [toast, setToast] = useState("");
  const [src, setSrc] = useState("");
  const loaded = useRef(false);
  const frameBox = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ w: 0, h: 0 });

  // La vista de compu se dibuja a 1280 px de ancho y se achica para entrar en el panel.
  useEffect(() => {
    const el = frameBox.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setBox({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const draft = localStorage.getItem(DRAFT_KEY);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCfg(draft ? readConfig(DRAFT_KEY) : readConfig(LIVE_KEY));
    setLive(JSON.stringify(readConfig(LIVE_KEY)));
    setSrc(siteUrl("/?preview=1"));
    loaded.current = true;
  }, []);

  // Cada cambio queda guardado como borrador: la vista previa lo toma al instante.
  useEffect(() => {
    if (loaded.current) localStorage.setItem(DRAFT_KEY, JSON.stringify(cfg));
  }, [cfg]);

  const dirty = live !== "" && JSON.stringify(cfg) !== live;
  const set = (fn: (c: SiteConfig) => SiteConfig) => setCfg((c) => fn(structuredClone(c)));
  const flash = (t: string) => { setToast(t); setTimeout(() => setToast(""), 2600); };

  function publish() {
    localStorage.setItem(LIVE_KEY, JSON.stringify(cfg));
    setLive(JSON.stringify(cfg));
    flash("¡Listo! Los cambios ya se ven en la tienda.");
  }
  function discard() {
    const l = readConfig(LIVE_KEY);
    setCfg(l);
    flash("Descartaste los cambios sin publicar.");
  }
  function reset() {
    if (!window.confirm("¿Volver al diseño original? Se pierden los cambios sin publicar.")) return;
    setCfg(DEFAULT_CONFIG);
    flash("Volviste al diseño original. Publicá para aplicarlo en la tienda.");
  }

  const move = (i: number, d: number) => set((c) => { const s = c.sections; const j = i + d; if (j < 0 || j >= s.length) return c; [s[i], s[j]] = [s[j], s[i]]; return c; });
  const withPhotos = PRODUCTS.filter((p) => p.price > 0);

  return (
    <div className="adm">
      <header className="adm-top">
        <div className="adm-brand"><span className="mark">LINO JAZ</span><span>Panel de diseño</span></div>
        <div className="adm-status">{dirty ? <span className="adm-dot warn">Cambios sin publicar</span> : <span className="adm-dot ok">Todo publicado</span>}</div>
        <div className="adm-actions">
          <a className="adm-btn" href={siteUrl("/")} target="_blank" rel="noreferrer">Ver tienda ↗</a>
          <button className="adm-btn" onClick={discard} disabled={!dirty}>Descartar</button>
          <button className="adm-btn adm-primary" onClick={publish} disabled={!dirty}>Publicar cambios</button>
        </div>
      </header>

      <div className="adm-body">
        <nav className="adm-nav" aria-label="Secciones del panel">
          {TABS.map((t) => (
            <button key={t.id} className={tab === t.id ? "on" : ""} onClick={() => setTab(t.id)}>
              <strong>{t.label}</strong><small>{t.hint}</small>
            </button>
          ))}
          <div className="adm-nav-foot">
            <button className="adm-link" onClick={reset}>Volver al diseño original</button>
            <p>Prototipo: los cambios se guardan en esta compu. En la tienda real se entra con usuario y contraseña y se guardan para todos.</p>
          </div>
        </nav>

        <section className="adm-editor">
          {tab === "portada" && (
            <div className="adm-group">
              <h2>Portada</h2>
              <p className="adm-help">Lo primero que se ve al entrar a la tienda.</p>
              <Text label="Texto chico arriba del título" value={cfg.hero.eyebrow} max={40} onChange={(v) => set((c) => { c.hero.eyebrow = v; return c; })} />
              <Text label="Título" value={cfg.hero.title} max={40} hint="Corto y en minúscula, como el resto de la marca" onChange={(v) => set((c) => { c.hero.title = v; return c; })} />
              <Text label="Texto" area value={cfg.hero.text} max={200} onChange={(v) => set((c) => { c.hero.text = v; return c; })} />
              <div className="adm-row">
                <Text label="Botón principal" value={cfg.hero.cta1.label} max={28} onChange={(v) => set((c) => { c.hero.cta1.label = v; return c; })} />
                <LinkSelect value={cfg.hero.cta1.href} onChange={(v) => set((c) => { c.hero.cta1.href = v; return c; })} />
              </div>
              <div className="adm-row">
                <Text label="Botón secundario" value={cfg.hero.cta2.label} max={28} hint="Dejalo vacío para ocultarlo" onChange={(v) => set((c) => { c.hero.cta2.label = v; return c; })} />
                <LinkSelect value={cfg.hero.cta2.href} onChange={(v) => set((c) => { c.hero.cta2.href = v; return c; })} />
              </div>
              <PhotoPicker value={cfg.hero.image} onChange={(v) => set((c) => { c.hero.image = v; return c; })} />

              <h3>Producto destacado</h3>
              <p className="adm-help">El bloque oscuro de la portada. Ideal para lanzamientos o fechas especiales.</p>
              <label className="adm-field">
                <span>Producto</span>
                <select value={cfg.feature.productId} onChange={(e) => set((c) => { c.feature.productId = e.target.value; c.feature.image = productPhotos(e.target.value)[0]?.slice(productPhotos(e.target.value)[0].indexOf("/fotos/")) ?? ""; return c; })}>
                  {withPhotos.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </label>
              <Text label="Texto chico" value={cfg.feature.eyebrow} max={50} onChange={(v) => set((c) => { c.feature.eyebrow = v; return c; })} />
              <Text label="Título" value={cfg.feature.title} max={60} onChange={(v) => set((c) => { c.feature.title = v; return c; })} />
              <Text label="Texto" area value={cfg.feature.text} max={260} onChange={(v) => set((c) => { c.feature.text = v; return c; })} />
              <Text label="Botón" value={cfg.feature.button} max={28} onChange={(v) => set((c) => { c.feature.button = v; return c; })} />
              <PhotoPicker value={cfg.feature.image} onChange={(v) => set((c) => { c.feature.image = v; return c; })} />
            </div>
          )}

          {tab === "secciones" && (
            <div className="adm-group">
              <h2>Secciones de la portada</h2>
              <p className="adm-help">Prendé o apagá cada bloque y ordenalos con las flechas.</p>
              <ol className="adm-sections">
                {cfg.sections.map((s, i) => (
                  <li key={s.id} className={s.visible ? "" : "off"}>
                    <label className="adm-switch">
                      <input type="checkbox" checked={s.visible} onChange={(e) => set((c) => { c.sections[i].visible = e.target.checked; return c; })} />
                      <span />
                    </label>
                    <strong>{SECTION_NAMES[s.id]}</strong>
                    <span className="adm-move">
                      <button aria-label="Subir" disabled={i === 0} onClick={() => move(i, -1)}>↑</button>
                      <button aria-label="Bajar" disabled={i === cfg.sections.length - 1} onClick={() => move(i, 1)}>↓</button>
                    </span>
                  </li>
                ))}
              </ol>
              <h3>Títulos</h3>
              <Text label="Elegí por categoría" value={cfg.cats.title} max={40} onChange={(v) => set((c) => { c.cats.title = v; return c; })} />
              <Text label="Los más elegidos" value={cfg.top.title} max={40} onChange={(v) => set((c) => { c.top.title = v; return c; })} />
              <Text label="Guía de aromas" value={cfg.aromas.title} max={40} onChange={(v) => set((c) => { c.aromas.title = v; return c; })} />
              <Text label="HABIT. · título" value={cfg.habit.title} max={60} onChange={(v) => set((c) => { c.habit.title = v; return c; })} />
              <Text label="HABIT. · texto" area value={cfg.habit.text} max={220} onChange={(v) => set((c) => { c.habit.text = v; return c; })} />
              <Text label="Empresas · título" value={cfg.empresas.title} max={60} onChange={(v) => set((c) => { c.empresas.title = v; return c; })} />
              <Text label="Empresas · texto" area value={cfg.empresas.text} max={200} onChange={(v) => set((c) => { c.empresas.text = v; return c; })} />
              <Text label="Empresas · botón" value={cfg.empresas.button} max={40} onChange={(v) => set((c) => { c.empresas.button = v; return c; })} />
            </div>
          )}

          {tab === "colores" && (
            <div className="adm-group">
              <h2>Colores</h2>
              <p className="adm-help">Elegí una paleta lista o ajustá cada color.</p>
              <div className="adm-palettes">
                {PALETTES.map((p) => (
                  <button key={p.name} onClick={() => set((c) => { c.colors = { ...p.colors }; return c; })} className={JSON.stringify(p.colors) === JSON.stringify(cfg.colors) ? "on" : ""}>
                    <span className="adm-swatches">{Object.values(p.colors).map((col, i) => <i key={i} style={{ background: col }} />)}</span>
                    {p.name}
                  </button>
                ))}
              </div>
              {COLOR_NAMES.map((n) => (
                <label key={n.key} className="adm-color">
                  <input type="color" value={cfg.colors[n.key]} onChange={(e) => set((c) => { c.colors[n.key] = e.target.value; return c; })} />
                  <span><strong>{n.label}</strong><small>{n.hint}</small></span>
                  <code>{cfg.colors[n.key]}</code>
                </label>
              ))}
            </div>
          )}

          {tab === "anuncios" && (
            <div className="adm-group">
              <h2>Barra de anuncios</h2>
              <p className="adm-help">En la compu se ven los primeros 4 juntos. En el celular van rotando de a uno.</p>
              {cfg.announcements.map((a, i) => (
                <div key={i} className="adm-list-row">
                  <input value={a} maxLength={60} onChange={(e) => set((c) => { c.announcements[i] = e.target.value; return c; })} aria-label={`Anuncio ${i + 1}`} />
                  <button className="adm-icon" aria-label="Subir" disabled={i === 0} onClick={() => set((c) => { const s = c.announcements; [s[i - 1], s[i]] = [s[i], s[i - 1]]; return c; })}>↑</button>
                  <button className="adm-icon" aria-label="Quitar" onClick={() => set((c) => { c.announcements.splice(i, 1); return c; })}>✕</button>
                </div>
              ))}
              {cfg.announcements.length < 8 && <button className="adm-btn" onClick={() => set((c) => { c.announcements.push(""); return c; })}>+ Agregar anuncio</button>}
            </div>
          )}

          {tab === "beneficios" && (
            <div className="adm-group">
              <h2>Beneficios</h2>
              <p className="adm-help">La franja de 4 beneficios debajo de la portada.</p>
              {cfg.perks.map((p, i) => (
                <div key={i} className="adm-row">
                  <Text label={`Beneficio ${i + 1}`} value={p.t} max={40} onChange={(v) => set((c) => { c.perks[i].t = v; return c; })} />
                  <Text label="Detalle" value={p.s} max={50} onChange={(v) => set((c) => { c.perks[i].s = v; return c; })} />
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="adm-preview" aria-label="Vista previa">
          <div className="adm-preview-bar">
            <span>Vista previa</span>
            <div className="adm-seg" role="group" aria-label="Dispositivo">
              <button className={device === "desktop" ? "on" : ""} onClick={() => setDevice("desktop")}>Compu</button>
              <button className={device === "mobile" ? "on" : ""} onClick={() => setDevice("mobile")}>Celular</button>
            </div>
          </div>
          <div className={`adm-frame ${device}`} ref={frameBox}>
            {src && (device === "desktop" && box.w ? (
              <iframe title="Vista previa de la tienda" src={src}
                style={{ width: 1280, height: box.h / Math.min(1, box.w / 1280), transform: `scale(${Math.min(1, box.w / 1280)})`, transformOrigin: "0 0", flex: "none" }} />
            ) : <iframe title="Vista previa de la tienda" src={src} />)}
          </div>
        </section>
      </div>
      {toast && <div className="adm-toast" role="status">{toast}</div>}
    </div>
  );
}

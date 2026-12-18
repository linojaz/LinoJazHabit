"use client";

// Diseño editable de la tienda (panel /admin).
// En el prototipo se guarda en este navegador: el panel escribe un BORRADOR y, al publicar, lo copia a la versión PUBLICADA.
// En la tienda real esto vive en la base de datos y se edita con usuario y contraseña.
import { useEffect, useState } from "react";
import { formatPrice, PROMOS } from "./store";

export type Link2 = { label: string; href: string };
export type SectionId = "perks" | "cats" | "top" | "feature" | "aromas" | "habit" | "empresas";

export type SiteConfig = {
  colors: { fondo: string; principal: string; acento: string; texto: string; destacado: string };
  announcements: string[];
  hero: { eyebrow: string; title: string; text: string; cta1: Link2; cta2: Link2; image: string };
  perks: { t: string; s: string }[];
  sections: { id: SectionId; visible: boolean }[];
  cats: { title: string };
  top: { title: string };
  feature: { productId: string; eyebrow: string; title: string; text: string; button: string; image: string };
  aromas: { title: string };
  habit: { title: string; text: string };
  empresas: { eyebrow: string; title: string; text: string; button: string };
};

export const SECTION_NAMES: Record<SectionId, string> = {
  perks: "Beneficios (cuotas, envío…)",
  cats: "Elegí por categoría",
  top: "Los más elegidos",
  feature: "Producto destacado",
  aromas: "Guía de aromas",
  habit: "HABIT.",
  empresas: "Empresas y mayoristas",
};

export const DEFAULT_CONFIG: SiteConfig = {
  colors: { fondo: "#f0ede2", principal: "#3c4534", acento: "#80412a", texto: "#2d2620", destacado: "#2f3a2a" },
  announcements: ["Bajá el ritmo", "10% menos pagando con transferencia", `${PROMOS.installments} cuotas sin interés`, `Envío gratis superando los ${formatPrice(PROMOS.freeShippingFrom)}`, "Envíos a todo el país"],
  hero: {
    eyebrow: "Lino Jaz · Córdoba",
    title: "bajá el ritmo",
    text: "Velas, aromas y mantas para habitar despacio. Rituales cotidianos hechos y elegidos a mano por una madre y sus hijas.",
    cta1: { label: "Comprar ahora", href: "/tienda" },
    cta2: { label: "Encontrá tu aroma", href: "/habit/test" },
    image: "/fotos/367367968-2.webp",
  },
  perks: [
    { t: `${PROMOS.installments} cuotas sin interés`, s: "Con todas las tarjetas de crédito" },
    { t: "10% off con transferencia", s: "Se aplica en el checkout" },
    { t: `Envío gratis desde ${formatPrice(PROMOS.freeShippingFrom)}`, s: "A todo el país" },
    { t: "Packaging de regalo", s: "En cada pedido, con nota si querés" },
  ],
  sections: (["perks", "cats", "top", "feature", "aromas", "habit", "empresas"] as SectionId[]).map((id) => ({ id, visible: true })),
  cats: { title: "elegí por categoría" },
  top: { title: "los más elegidos" },
  feature: {
    productId: "386831266",
    eyebrow: "Edición limitada · Navidad 2026",
    title: "vela 00:00, un deseo a medianoche",
    text: "Encendé tu vela durante la cena de Nochebuena. Cuando el reloj marque las doce, cerrá los ojos y pedí un deseo. Soplá suavemente y guardalo para vos.",
    button: "Quiero la mía",
    image: "/fotos/386831266-1.webp",
  },
  aromas: { title: "guía de aromas" },
  habit: { title: "los aromas también se habitan", text: "Hacé el test, recibí tres muestras en casa, elegí tu envase y después renová solo el aroma, a menor costo." },
  empresas: { eyebrow: "Empresas", title: "regalos corporativos con tu logo", text: "Descuentos desde 10 unidades: 5%, 10%, 15% y hasta 20% desde 50 unidades.", button: "Ver mayoristas y empresas" },
};

export const LIVE_KEY = "linojaz-diseno";
export const DRAFT_KEY = "linojaz-diseno-borrador";

/** Junta lo guardado con los valores por defecto (por si se agregan campos nuevos). */
export function mergeConfig(saved: Partial<SiteConfig> | null): SiteConfig {
  if (!saved || typeof saved !== "object") return DEFAULT_CONFIG;
  const d = DEFAULT_CONFIG;
  const known = new Set(d.sections.map((s) => s.id));
  const sections = Array.isArray(saved.sections) ? saved.sections.filter((s) => known.has(s.id)) : d.sections;
  for (const s of d.sections) if (!sections.some((x) => x.id === s.id)) sections.push(s);
  return {
    ...d, ...saved,
    colors: { ...d.colors, ...saved.colors },
    hero: { ...d.hero, ...saved.hero, cta1: { ...d.hero.cta1, ...saved.hero?.cta1 }, cta2: { ...d.hero.cta2, ...saved.hero?.cta2 } },
    feature: { ...d.feature, ...saved.feature },
    habit: { ...d.habit, ...saved.habit },
    empresas: { ...d.empresas, ...saved.empresas },
    cats: { ...d.cats, ...saved.cats },
    top: { ...d.top, ...saved.top },
    aromas: { ...d.aromas, ...saved.aromas },
    announcements: Array.isArray(saved.announcements) ? saved.announcements : d.announcements,
    perks: Array.isArray(saved.perks) ? saved.perks : d.perks,
    sections,
  };
}

export function readConfig(key: string): SiteConfig {
  try { return mergeConfig(JSON.parse(localStorage.getItem(key) ?? "null")); } catch { return DEFAULT_CONFIG; }
}

const isPreview = () => typeof location !== "undefined" && new URLSearchParams(location.search).get("preview") === "1";

/** Diseño vigente. En la vista previa del panel (?preview=1) muestra el borrador y se actualiza en vivo. */
export function useSiteConfig(): SiteConfig {
  const [cfg, setCfg] = useState<SiteConfig>(DEFAULT_CONFIG);
  useEffect(() => {
    const key = isPreview() ? DRAFT_KEY : LIVE_KEY;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCfg(readConfig(key));
    const onStorage = (e: StorageEvent) => { if (e.key === key) setCfg(readConfig(key)); };
    addEventListener("storage", onStorage);
    return () => removeEventListener("storage", onStorage);
  }, []);
  return cfg;
}

/** Aplica los colores del diseño a toda la tienda. */
export function ThemeColors() {
  const cfg = useSiteConfig();
  useEffect(() => {
    if (isPreview()) document.documentElement.classList.add("is-preview");
    const r = document.documentElement.style;
    r.setProperty("--hueso", cfg.colors.fondo);
    r.setProperty("--oliva", cfg.colors.principal);
    r.setProperty("--oxido", cfg.colors.acento);
    r.setProperty("--carbon", cfg.colors.texto);
    r.setProperty("--destacado", cfg.colors.destacado);
  }, [cfg.colors]);
  return null;
}

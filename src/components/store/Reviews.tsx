"use client";

import { useEffect, useState } from "react";

type Review = { name: string; stars: number; text: string; date: string };
const KEY = "linojaz-reviews";

/** Reseñas: en el prototipo se guardan solo en este navegador. En producción van a la base de datos con moderación. */
export default function Reviews({ productId }: { productId: string }) {
  const [list, setList] = useState<Review[]>([]);
  const [stars, setStars] = useState(5);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    try {
      const all = JSON.parse(localStorage.getItem(KEY) ?? "{}");
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setList(all[productId] ?? []);
    } catch {}
  }, [productId]);

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const r: Review = { name: String(f.get("name")).trim().slice(0, 60), stars, text: String(f.get("text")).trim().slice(0, 600), date: new Date().toLocaleDateString("es-AR") };
    const next = [r, ...list];
    setList(next);
    setOpen(false);
    try {
      const all = JSON.parse(localStorage.getItem(KEY) ?? "{}");
      all[productId] = next;
      localStorage.setItem(KEY, JSON.stringify(all));
    } catch {}
  }

  const avg = list.length ? list.reduce((n, r) => n + r.stars, 0) / list.length : 0;
  return (
    <div className="stack" style={{ gap: 16 }}>
      <div className="row" style={{ justifyContent: "space-between" }}>
        <h2>opiniones</h2>
        <button className="btn btn-ghost btn-sm" onClick={() => setOpen(!open)} aria-expanded={open}>Dejar mi opinión</button>
      </div>
      {list.length > 0
        ? <p><span className="stars" aria-label={`${avg.toFixed(1)} de 5`}>{"★".repeat(Math.round(avg))}{"☆".repeat(5 - Math.round(avg))}</span> {avg.toFixed(1)} · {list.length} {list.length === 1 ? "opinión" : "opiniones"}</p>
        : <p className="small" style={{ fontSize: 14 }}>Todavía no hay opiniones de este producto. Las reseñas de tu tienda actual se suman cuando migremos los datos.</p>}
      {open && (
        <form onSubmit={submit} className="sheet pad stack" style={{ gap: 12, maxWidth: 560 }}>
          <div className="row" role="radiogroup" aria-label="Puntaje" style={{ gap: 4 }}>
            {[1, 2, 3, 4, 5].map((n) => (
              <button key={n} type="button" role="radio" aria-checked={stars === n} aria-label={`${n} estrellas`} className="starbtn" onClick={() => setStars(n)}>{n <= stars ? "★" : "☆"}</button>
            ))}
          </div>
          <label className="field">Tu nombre<input className="input" name="name" required maxLength={60} /></label>
          <label className="field">Tu opinión<textarea className="input" name="text" required maxLength={600} rows={4} /></label>
          <div><button className="btn" type="submit">Publicar</button></div>
        </form>
      )}
      {list.map((r, i) => (
        <article key={i} className="sheet pad stack" style={{ gap: 6 }}>
          <span className="stars">{"★".repeat(r.stars)}{"☆".repeat(5 - r.stars)}</span>
          <p>{r.text}</p>
          <span className="small">{r.name} · {r.date}</span>
        </article>
      ))}
    </div>
  );
}

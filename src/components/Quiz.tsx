"use client";

import { go } from "@/lib/nav";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { QUESTIONS, scoreQuiz } from "@/lib/quiz";
import { formatARS, getProduct } from "@/lib/catalog";
import { useCart } from "@/lib/cart";

export default function Quiz() {
  const [step, setStep] = useState(-1);
  const [answers, setAnswers] = useState<number[]>([]);
  const { add } = useCart();
  const router = useRouter();
  const muestrario = getProduct("MUESTRARIO-3")!;

  if (step < 0) {
    return (
      <div className="stack" style={{ gap: 20, maxWidth: 640 }}>
        <span className="eyebrow">Test de aromas · 1 minuto</span>
        <h1>encontrá el aroma de tu casa</h1>
        <p className="lede">Contestá cuatro preguntas y te sugerimos tres aromas. Esas tres muestras te llegan a tu casa para que las pruebes con calma.</p>
        <div><button className="btn" onClick={() => { setAnswers([]); setStep(0); }}>Empezar el test</button></div>
        <p className="small">Las preguntas orientan tu gusto. No es un diagnóstico de salud.</p>
      </div>
    );
  }

  if (step < QUESTIONS.length) {
    const q = QUESTIONS[step];
    return (
      <div className="stack" style={{ gap: 24 }}>
        <div className="stack" style={{ gap: 10 }}>
          <span className="small title" style={{ fontWeight: 600 }}>Pregunta {step + 1} de {QUESTIONS.length}</span>
          <div style={{ display: "grid", gridTemplateColumns: `repeat(${QUESTIONS.length}, minmax(0, 1fr))`, gap: 6 }} aria-hidden="true">
            {QUESTIONS.map((_, i) => <div key={i} style={{ height: 4, background: i <= step ? "var(--oliva)" : "var(--line)" }} />)}
          </div>
        </div>
        <h1 style={{ fontSize: 40 }}>{q.title}</h1>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 10 }}>
          {q.options.map((o, i) => (
            <button key={o.label} className="choice" style={{ padding: 20, minHeight: 96 }} onClick={() => { setAnswers([...answers.slice(0, step), i]); setStep(step + 1); }}>
              <strong style={{ fontSize: 17 }}>{o.label}</strong>
              <small style={{ color: "var(--muted)" }}>{o.hint}</small>
            </button>
          ))}
        </div>
        <div><button className="btn btn-ghost" onClick={() => setStep(step - 1)}>Volver</button></div>
      </div>
    );
  }

  const results = scoreQuiz(answers);
  const order = () => {
    add({ sku: muestrario.sku, aromas: results.map((r) => r.id) });
    go(router, "/carrito");
  };

  return (
    <div className="stack" style={{ gap: 28 }}>
      <div className="stack" style={{ gap: 12, maxWidth: 680 }}>
        <span className="eyebrow">Tus tres aromas sugeridos</span>
        <h1>estas son las muestras que te llegan a casa</h1>
        <p>Probalas unos días en el ambiente que elegiste. Cuando encuentres la tuya, elegís tu envase de vela o difusor con ese aroma.</p>
      </div>
      <div className="grid" style={{ gap: 16 }}>
        {results.map((r) => (
          <div key={r.id} className="sheet sheet-top pad stack" style={{ gap: 10 }}>
            <div className="row" style={{ justifyContent: "space-between", alignItems: "baseline" }}>
              <div className="num" style={{ fontSize: 44, color: "var(--oliva)" }}>{r.id}</div>
              <span className="eyebrow">{r.rank}</span>
            </div>
            <div className="title" style={{ fontSize: 18, letterSpacing: "0.1em" }}>{r.name}</div>
            <p style={{ fontSize: 14 }}>{r.notes}.</p>
            <p className="small" style={{ fontSize: 14 }}>{r.why}</p>
          </div>
        ))}
      </div>
      <div className="dark row" style={{ padding: 28, justifyContent: "space-between", gap: 20 }}>
        <div className="stack" style={{ gap: 6, flex: "1 1 320px" }}>
          <div className="title" style={{ fontSize: 22 }}>muestrario de 3 aromas</div>
          <p style={{ fontSize: 15 }}>{formatARS(muestrario.price)} · 3 frascos de 2 ml · Pagás con Mercado Pago</p>
        </div>
        <button className="btn btn-cta" onClick={order}>Pedir mis 3 muestras</button>
      </div>
      <div className="row">
        <button className="btn btn-ghost" onClick={() => { setAnswers([]); setStep(-1); }}>Hacer el test de nuevo</button>
        <Link href="/habit#biblioteca" className="small">Ver toda la biblioteca</Link>
      </div>
    </div>
  );
}

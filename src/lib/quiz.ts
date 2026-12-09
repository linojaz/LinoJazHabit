import { AROMAS, type Aroma } from "./catalog";

// Puntaje por aroma, en el orden de AROMAS (01..06).
type Option = { label: string; hint: string; pts: number[]; why: string };
type Question = { id: string; title: string; options: Option[] };

export const QUESTIONS: Question[] = [
  {
    id: "lugar",
    title: "¿dónde lo vas a usar?",
    options: [
      { label: "Living", hint: "Donde recibís y te quedás un rato.", pts: [1, 0, 0, 2, 2, 1], why: "va bien en el living" },
      { label: "Dormitorio", hint: "Para bajar el ritmo al final del día.", pts: [0, 2, 2, 0, 0, 2], why: "es ideal para el dormitorio" },
      { label: "Baño", hint: "Fresco y limpio.", pts: [2, 2, 1, 0, 0, 0], why: "es fresco para el baño" },
      { label: "Cocina o entrada", hint: "Lo primero que se siente al llegar.", pts: [2, 0, 1, 1, 0, 0], why: "es luminoso para la entrada" },
    ],
  },
  {
    id: "sentir",
    title: "¿qué querés sentir en ese momento?",
    options: [
      { label: "Calma", hint: "Un rato propio, sin apuro.", pts: [0, 2, 2, 0, 0, 1], why: "te acompaña a bajar el ritmo" },
      { label: "Energía", hint: "Arrancar el día con ganas.", pts: [2, 0, 1, 1, 0, 0], why: "despierta los sentidos" },
      { label: "Calidez", hint: "Casa abrigada, luz baja.", pts: [0, 0, 0, 1, 1, 2], why: "abriga el ambiente" },
      { label: "Frescura", hint: "Ventana abierta, casa limpia.", pts: [1, 2, 1, 0, 0, 0], why: "deja sensación de limpio" },
    ],
  },
  {
    id: "familia",
    title: "¿qué familia te gusta más?",
    options: [
      { label: "Cítricos", hint: "Limón, bergamota, pomelo.", pts: [3, 0, 0, 0, 0, 0], why: "tiene la nota cítrica que buscás" },
      { label: "Hierbas y flores", hint: "Lavanda, té, eucalipto.", pts: [0, 1, 3, 0, 0, 0], why: "tiene las hierbas que te gustan" },
      { label: "Maderas", hint: "Cedro, sándalo, vetiver.", pts: [0, 0, 0, 3, 2, 1], why: "tiene el fondo de madera que buscás" },
      { label: "Dulces", hint: "Vainilla, ámbar.", pts: [0, 0, 0, 0, 1, 3], why: "tiene la nota dulce que te gusta" },
    ],
  },
  {
    id: "intensidad",
    title: "¿qué intensidad preferís?",
    options: [
      { label: "Suave", hint: "Que se sienta al pasar.", pts: [1, 2, 1, 0, 0, 0], why: "es suave" },
      { label: "Media", hint: "Presente, sin invadir.", pts: [1, 1, 1, 1, 1, 1], why: "tiene intensidad media" },
      { label: "Intensa", hint: "Que llene el ambiente.", pts: [0, 0, 0, 1, 2, 2], why: "es intenso" },
    ],
  },
];

export type QuizResult = Aroma & { rank: string; why: string };

/** answers[i] = índice de la opción elegida en QUESTIONS[i]. Devuelve los 3 aromas sugeridos. */
export function scoreQuiz(answers: number[]): QuizResult[] {
  const score = AROMAS.map(() => 0);
  const whys: string[][] = AROMAS.map(() => []);
  answers.forEach((ai, qi) => {
    const opt = QUESTIONS[qi]?.options[ai];
    if (!opt) return;
    opt.pts.forEach((p, k) => {
      score[k] += p;
      if (p >= 2) whys[k].push(opt.why);
    });
  });
  const ranks = ["Tu favorito", "Segunda opción", "Tercera opción"];
  return score
    .map((v, k) => ({ v, k }))
    .sort((a, b) => b.v - a.v || a.k - b.k)
    .slice(0, 3)
    .map(({ k }, i) => ({
      ...AROMAS[k],
      rank: ranks[i],
      why: whys[k].length
        ? "Te lo sugerimos porque " + whys[k].slice(0, 2).join(" y ") + "."
        : "Para que compares con un perfil distinto.",
    }));
}

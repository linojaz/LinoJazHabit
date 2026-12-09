import { notFound } from "next/navigation";

const PAGES: Record<string, { title: string; body: string }> = {
  envios: { title: "envíos y retiros", body: "Enviamos a todo el país desde Córdoba. Costos y plazos a definir." },
  "como-recargar": { title: "cómo recargar tu vela o difusor", body: "Instrucciones de uso y seguridad a completar tras la validación de cada producto." },
  arrepentimiento: { title: "botón de arrepentimiento", body: "Podés revocar tu compra dentro de los 10 días corridos desde que la recibiste. Formulario a completar." },
};

export function generateStaticParams() {
  return Object.keys(PAGES).map((slug) => ({ slug }));
}

export const instant = false;

export default async function Ayuda({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = PAGES[slug];
  if (!page) notFound();
  return (
    <section className="wrap section stack" style={{ gap: 20, maxWidth: 760 }}>
      <span className="eyebrow">Ayuda</span>
      <h1>{page.title}</h1>
      <p>{page.body}</p>
    </section>
  );
}

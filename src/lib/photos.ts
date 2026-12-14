// Fotos reales de cada producto (copiadas de la tienda actual de Tiendanube a public/fotos/<id>-<n>.webp).
// Si un producto no tiene fotos se muestra la ilustración de ProductArt.
const COUNT: Record<string, number> = {
  "367366851": 3,
  "367367968": 3,
  "367368524": 3,
  "367370305": 4,
  "375408455": 2,
  "386831266": 1,
  "367373009": 2,
  "367376357": 3,
  "367379075": 2,
  "373072404": 2,
  "373072424": 2,
  "373072653": 2,
  "375341727": 5,
  "367437785": 6,
  "367439939": 3,
  "367446688": 4,
  "373079073": 1,
  "373079961": 2,
  "383363677": 3,
  "383364880": 3,
  "383365387": 2,
  "383365608": 2,
  "383365799": 2,
  "383366933": 2,
  "383367325": 2,
  "383367830": 3,
  "383368024": 3,
  "383368269": 3,
  "383368546": 4,
  "383368879": 4,
  "380690143": 1,
  "380717009": 1,
};

export function productPhotos(id: string): string[] {
  const n = COUNT[id] ?? 0;
  return Array.from({ length: n }, (_, i) => asset(`/fotos/${id}-${i + 1}.webp`));
}

// En el prototipo estático las rutas tienen que ser relativas a la raíz del sitio
// (window.__ljRoot lo inyecta scripts/static-relative.py). En el sitio real queda igual.
export function asset(path: string): string {
  if (process.env.NEXT_PUBLIC_STATIC_DEMO === "1" && typeof window !== "undefined") {
    const root = (window as unknown as { __ljRoot?: string }).__ljRoot;
    if (root) return new URL(path.slice(1), root).href;
  }
  return path;
}

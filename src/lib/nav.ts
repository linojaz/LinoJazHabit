// Navegación que también funciona en el prototipo estático (rutas relativas).
// En el sitio real usa el router de Next; en la demo estática usa window.__ljGo,
// que inyecta scripts/static-relative.py en cada página.
type Pushable = { push: (href: string) => void };

export function go(router: Pushable, path: string) {
  const w = typeof window !== "undefined" ? (window as unknown as { __ljGo?: (p: string) => void }) : undefined;
  if (process.env.NEXT_PUBLIC_STATIC_DEMO === "1" && w?.__ljGo) {
    w.__ljGo(path);
    return;
  }
  router.push(path);
}

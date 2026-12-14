import { Suspense } from "react";
import SearchResults from "@/components/store/SearchResults";

export const metadata = { title: "Buscar" };

export default function Buscar() {
  return (
    <section className="wrap section stack" style={{ gap: 20 }}>
      <Suspense fallback={<h1>buscar</h1>}><SearchResults /></Suspense>
    </section>
  );
}

import type { Metadata } from "next";
import Quiz from "@/components/Quiz";

export const metadata: Metadata = { title: "Test de aromas · HABIT." };

export default function TestPage() {
  return (
    <section className="section" style={{ maxWidth: 960, margin: "0 auto", padding: "56px 24px 80px" }}>
      <Quiz />
    </section>
  );
}

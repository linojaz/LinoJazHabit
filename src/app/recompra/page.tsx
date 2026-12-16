import type { Metadata } from "next";
import Reorder from "@/components/store/Reorder";

export const metadata: Metadata = { title: "Tu pedido de siempre", description: "Repetí tu pedido en un toque: lo abrís desde el aviso de WhatsApp y pagás." };

export default function Recompra() {
  return <Reorder />;
}

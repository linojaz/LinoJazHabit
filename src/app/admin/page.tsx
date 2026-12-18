import type { Metadata } from "next";
import AdminPanel from "@/components/admin/AdminPanel";

export const metadata: Metadata = { title: "Panel de diseño", robots: { index: false } };

export default function Admin() {
  return <AdminPanel />;
}

import CategoryView from "@/components/store/CategoryView";
import { getCategory } from "@/lib/store";

export const metadata = { title: "Tienda" };

export default function Tienda() {
  return <CategoryView cat={getCategory("tienda")!} />;
}

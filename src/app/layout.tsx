import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Lora } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/lib/cart";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { ThemeColors } from "@/lib/site-config";

const title = Plus_Jakarta_Sans({ variable: "--font-title", subsets: ["latin"], weight: ["500", "600", "700", "800"] });
const text = Lora({ variable: "--font-text", subsets: ["latin"], weight: ["400", "500", "600"], style: ["normal", "italic"] });

export const metadata: Metadata = {
  title: { default: "Lino Jaz", template: "%s · Lino Jaz" },
  description: "Objetos y rituales para una casa más lenta. Aromas HABIT, cestería, mesa y bazar, textiles y recién nacido.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-AR" className={`${title.variable} ${text.variable}`}>
      <body>
        <CartProvider>
          <ThemeColors />
          <Header />
          <main>{children}</main>
          <Footer />
        </CartProvider>
      </body>
    </html>
  );
}

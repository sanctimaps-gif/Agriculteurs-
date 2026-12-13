import { withBase } from "@/lib/runtime";
import type { Metadata, Viewport } from "next";
import { Inter, Fraunces } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { ServiceWorker } from "@/components/layout/ServiceWorker";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const fraunces = Fraunces({ variable: "--font-fraunces", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "AgriTerre — Comprendre l'agriculture, apprendre de la terre, construire demain", template: "%s · AgriTerre" },
  description:
    "AgriTerre : plateforme de référence sur l'agriculture française, européenne et mondiale — encyclopédie, statistiques sourcées, AgriBio, orientation, outils professionnels et assistants IA spécialisés.",
  applicationName: "AgriTerre",
  manifest: withBase("/manifest.webmanifest"),
  icons: { icon: withBase("/icons/icon.svg"), apple: withBase("/icons/icon-192.png") },
};

export const viewport: Viewport = { themeColor: "#294B35", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${inter.variable} ${fraunces.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <a href="#contenu" className="skip-link">Aller au contenu</a>
        <Header />
        <main id="contenu" className="flex-1">{children}</main>
        <Footer />
        <ServiceWorker />
      </body>
    </html>
  );
}

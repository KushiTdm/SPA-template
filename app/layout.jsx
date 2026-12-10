import { Bodoni_Moda, Cormorant_Garamond, Jost } from "next/font/google";
import "./globals.css";

const bodoni = Bodoni_Moda({
  subsets: ["latin"],
  weight: ["400", "500"],
  style: ["normal", "italic"],
  variable: "--font-bodoni",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const jost = Jost({
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  variable: "--font-jost",
  display: "swap",
});

export const metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://loree-spa.san3neb.workers.dev"),
  title: "L'ORÉE — Spa et Bien-être, Paris",
  description:
    "Maison L'Orée, Paris VIIIᵉ. Un spa et une maison de bien-être : soins signatures, massages, hammam, piscine et boutique. Ouvert tous les jours.",
  openGraph: {
    title: "L'ORÉE — Spa et Bien-être, Paris",
    description:
      "Maison de soins à Paris : soins du visage et du corps, hammam, piscine intérieure et boutique.",
    type: "website",
    locale: "fr_FR",
    images: [{ url: "/images/og.jpg", width: 1200, height: 630, alt: "Maison L'Orée — Spa et Bien-être" }],
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0F0E0C",
};

export default function RootLayout({ children }) {
  return (
    <html lang="fr" className={`${bodoni.variable} ${cormorant.variable} ${jost.variable}`}>
      <body>{children}</body>
    </html>
  );
}

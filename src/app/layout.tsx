import type { Metadata, Viewport } from "next";
import { Allura, Playfair_Display } from "next/font/google";
import type { CSSProperties, ReactNode } from "react";
import { evento } from "@/data/evento";
import "./globals.css";

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
});

const allura = Allura({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-allura",
  display: "swap",
});

const variables = {
  "--evento-crema": evento.paleta.crema,
  "--evento-crema-profunda": evento.paleta.cremaProfunda,
  "--evento-marfil": evento.paleta.marfil,
  "--evento-dorado": evento.paleta.dorado,
  "--evento-dorado-suave": evento.paleta.doradoSuave,
  "--evento-tinta": evento.paleta.tinta,
  "--evento-tinta-suave": evento.paleta.tintaSuave,
} as CSSProperties;

export const metadata: Metadata = {
  title: evento.textos.tituloPagina,
  description: evento.textos.descripcionPagina,
};

export const viewport: Viewport = {
  themeColor: evento.paleta.crema,
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="es"
      className={`${playfair.variable} ${allura.variable} h-full antialiased`}
      style={variables}
    >
      <body className="min-h-full">{children}</body>
    </html>
  );
}

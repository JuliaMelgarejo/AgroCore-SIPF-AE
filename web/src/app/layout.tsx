import type { Metadata } from "next";
import { Poppins, Source_Sans_3 } from "next/font/google";
import { ProveedorSesion } from "@/components/comunes/sesion";
import { BarraDemo } from "@/components/layout/barra-demo";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

const titulos = Poppins({ subsets: ["latin"], weight: ["500", "600"], variable: "--fuente-titulos" });
const texto = Source_Sans_3({ subsets: ["latin"], variable: "--fuente-texto" });

export const metadata: Metadata = {
  title: { default: "AgroCore · SIPF-AE", template: "%s · AgroCore" },
  description: "Planificación y predicción de campañas agrícolas por lote.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-AR" className={`${titulos.variable} ${texto.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <ProveedorSesion>
          <BarraDemo />
          {children}
          <Toaster />
        </ProveedorSesion>
      </body>
    </html>
  );
}

import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import { ProveedorDatos } from "@/components/comunes/datos";
import { ProveedorSesion } from "@/components/comunes/sesion";
import { BarraDemo } from "@/components/layout/barra-demo";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

const titulos = Poppins({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--fuente-titulos" });

export const metadata: Metadata = {
  title: { default: "AgroCore · SIPF-AE", template: "%s · AgroCore" },
  description: "Planificación y predicción de campañas agrícolas por lote.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-AR" className={`${titulos.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <ProveedorDatos>
          <ProveedorSesion>
            <BarraDemo />
            {children}
            <Toaster />
          </ProveedorSesion>
        </ProveedorDatos>
      </body>
    </html>
  );
}

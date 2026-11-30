import { EstructuraCliente } from "@/components/layout/estructura-cliente";

export default function LayoutCliente({ children }: { children: React.ReactNode }) {
  return <EstructuraCliente>{children}</EstructuraCliente>;
}

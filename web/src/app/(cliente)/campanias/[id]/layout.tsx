import { HubCampania } from "@/components/campanias/hub-campania";

export default async function LayoutCampania({ children, params }: { children: React.ReactNode; params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <HubCampania id={id}>{children}</HubCampania>;
}

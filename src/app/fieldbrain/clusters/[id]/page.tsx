import { notFound } from "next/navigation";
import { clusters, getCluster } from "@/lib/data";
export const generateStaticParams = () => clusters.map((c) => ({ id: c.id }));
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const c = getCluster(id);
  if (!c) notFound();
  return <h1 className="text-[28px] font-semibold">{c.name}</h1>;
}

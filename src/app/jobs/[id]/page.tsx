import { notFound } from "next/navigation";
import { getJob, jobs } from "@/lib/data";
export const generateStaticParams = () => jobs.map((j) => ({ id: j.id }));
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!getJob(id)) notFound();
  return <h1 className="text-[28px] font-semibold">Job {id}</h1>;
}

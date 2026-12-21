import Link from "next/link";
import { notFound } from "next/navigation";
import { createServiceClient } from "../../../../../lib/supabase/server";
import MaisonForm from "../MaisonForm";

export const dynamic = "force-dynamic";

export default async function MaisonEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  let initial: any = null;
  if (id !== "nouvelle") {
    const sb = createServiceClient()!;
    const { data } = await sb.from("maisons").select("*").eq("id", id).maybeSingle();
    if (!data) notFound();
    initial = data;
  }
  return (
    <div className="admin-page">
      <Link href="/console-x7k2/maisons" className="a-back">← Retour aux maisons</Link>
      <h1>{initial ? `Modifier - ${initial.nom}` : "Nouvelle maison"}</h1>
      <MaisonForm initial={initial ?? undefined} id={initial?.id} />
    </div>
  );
}

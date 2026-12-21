import Link from "next/link";
import { createServiceClient } from "../../../../../lib/supabase/server";
import RealisationForm from "../RealisationForm";

export const dynamic = "force-dynamic";

export default async function RealisationEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  let initial: any = null;
  if (id !== "nouvelle") {
    const sb = createServiceClient()!;
    const { data } = await sb.from("realisations").select("*").eq("id", id).maybeSingle();
    if (!data) return <p>Introuvable.</p>;
    initial = data;
  }
  return (
    <div className="admin-page">
      <Link href="/console-x7k2/realisations" className="a-back">← Retour aux réalisations</Link>
      <h1>{initial ? `Modifier - ${initial.nom}` : "Nouvelle réalisation"}</h1>
      <RealisationForm initial={initial ?? undefined} id={initial?.id} />
    </div>
  );
}

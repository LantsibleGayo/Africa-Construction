import Link from "next/link";
import { createServiceClient } from "../../../../lib/supabase/server";
import RealisationsTable from "./RealisationsTable";

export const dynamic = "force-dynamic";

export default async function RealisationsPage() {
  const sb = createServiceClient()!;
  const [{ data: reals }, { data: vendues }] = await Promise.all([
    sb.from("realisations").select("id,nom,slug,categorie,lieu,annee,duree,client,etendue,images").order("annee", { ascending: false }),
    sb.from("maisons").select("id,nom,slug,images,date_vente").eq("statut", "vendue"),
  ]);
  const soldRows = (vendues ?? []).map((m: any) => ({
    ...m, source: "maison", categorie: "Bâtiment",
    annee: m.date_vente ? new Date(m.date_vente).getFullYear() : null,
  }));
  const rows = [
    ...(reals ?? []).map((r: any) => ({ ...r, source: "realisations" })),
    ...soldRows,
  ].sort((a, b) => (b.annee ?? 0) - (a.annee ?? 0));

  return (
    <div className="admin-page">
      <div className="a-head">
        <h1>Réalisations</h1>
        <Link className="a-btn primary" href="/console-x7k2/realisations/nouvelle">+ Ajouter</Link>
      </div>
      <RealisationsTable rows={rows} />
      <p className="a-hint">
        Les maisons vendues apparaissent ici automatiquement - elles se modifient
        depuis la page Maison.
      </p>
    </div>
  );
}

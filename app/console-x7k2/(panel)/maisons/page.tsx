import Link from "next/link";
import { createServiceClient } from "../../../../lib/supabase/server";
import MaisonsTable from "./MaisonsTable";

export const dynamic = "force-dynamic";

export default async function MaisonsPage({
  searchParams,
}: {
  searchParams: Promise<{ statut?: string; q?: string; page?: string }>;
}) {
  const { statut, q, page: pageParam } = await searchParams;
  const page = Math.max(1, parseInt(pageParam || "1", 10) || 1);
  const PER = 20;
  const sb = createServiceClient()!;
  let query = sb
    .from("maisons")
    .select("id,nom,slug,prix,statut,localisation,date_vente,images", { count: "exact" })
    .neq("statut", "vendue")
    .order("created_at", { ascending: false })
    .range((page - 1) * PER, page * PER - 1);
  if (statut) query = query.eq("statut", statut);
  if (q) query = query.ilike("nom", `%${q}%`);
  const { data: rows, count } = await query;
  const total = count ?? 0;
  const pages = Math.max(1, Math.ceil(total / PER));

  const pageHref = (p: number) => {
    const s = new URLSearchParams();
    if (statut) s.set("statut", statut);
    if (q) s.set("q", q);
    if (p > 1) s.set("page", String(p));
    const qs = s.toString();
    return `/console-x7k2/maisons${qs ? `?${qs}` : ""}`;
  };

  return (
    <div className="admin-page">
      <div className="a-head">
        <h1>Maisons à vendre</h1>
        <Link className="a-btn primary" href="/console-x7k2/maisons/nouvelle">+ Ajouter</Link>
      </div>
      <form className="a-filters" method="get">
        <input name="q" placeholder="Rechercher…" defaultValue={q} />
        <select name="statut" defaultValue={statut || ""}>
          <option value="">Tous les statuts</option>
          <option value="disponible">Disponible</option>
          <option value="sur_plan">Sur plan</option>
          <option value="reservee">Réservée</option>
        </select>
        <button className="a-btn" type="submit">Filtrer</button>
      </form>
      <MaisonsTable rows={rows ?? []} />
      {pages > 1 && (
        <nav className="a-pager" aria-label="Pagination">
          {page > 1 && <Link className="a-btn small" href={pageHref(page - 1)}>← Précédent</Link>}
          <span className="a-hint">Page {page} / {pages} - {total} maison{total > 1 ? "s" : ""}</span>
          {page < pages && <Link className="a-btn small" href={pageHref(page + 1)}>Suivant →</Link>}
        </nav>
      )}
      <p className="a-hint">
        Une maison passée à « Vendue » apparaît automatiquement dans les réalisations
        (réglable dans les paramètres).
      </p>
    </div>
  );
}

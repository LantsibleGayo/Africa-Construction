import Link from "next/link";
import { Suspense } from "react";
import { createServiceClient } from "../../../lib/supabase/server";

export const dynamic = "force-dynamic";

async function DashboardCards() {
  const sb = createServiceClient()!;
  const [dispo, vendues, surPlan, reals] = await Promise.all([
    sb.from("maisons").select("id", { count: "exact", head: true }).eq("statut", "disponible"),
    sb.from("maisons").select("id", { count: "exact", head: true }).eq("statut", "vendue"),
    sb.from("maisons").select("id", { count: "exact", head: true }).in("statut", ["sur_plan", "reservee"]),
    sb.from("realisations").select("id", { count: "exact", head: true }),
  ]);

  const cards = [
    { label: "Maisons disponibles", value: dispo.count ?? 0, href: "/console-x7k2/maisons?statut=disponible" },
    { label: "Maisons sur plan / réservées", value: surPlan.count ?? 0, href: "/console-x7k2/maisons" },
    { label: "Maisons vendues", value: vendues.count ?? 0, href: "/console-x7k2/maisons?statut=vendue" },
    { label: "Réalisations", value: reals.count ?? 0, href: "/console-x7k2/realisations" },
  ];

  return (
    <div className="a-cards">
      {cards.map((c) => (
        <Link key={c.label} href={c.href} prefetch className="a-card">
          <strong>{c.value}</strong>
          <span>{c.label}</span>
        </Link>
      ))}
    </div>
  );
}

function CardsFallback() {
  return (
    <div className="a-skel" aria-hidden="true">
      <div className="sk-cards">
        <div className="sk-card" />
        <div className="sk-card" />
        <div className="sk-card" />
        <div className="sk-card" />
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  return (
    <div className="admin-page">
      <h1>Tableau de bord</h1>
      <Suspense fallback={<CardsFallback />}>
        <DashboardCards />
      </Suspense>
      <div className="a-actions">
        <Link className="a-btn primary" href="/console-x7k2/maisons/nouvelle" prefetch>+ Ajouter une maison</Link>
        <Link className="a-btn" href="/console-x7k2/realisations/nouvelle" prefetch>+ Ajouter une réalisation</Link>
      </div>
    </div>
  );
}

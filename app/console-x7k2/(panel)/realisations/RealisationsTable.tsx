"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { deleteRealisation } from "../../actions";

export default function RealisationsTable({ rows }: { rows: any[] }) {
  const router = useRouter();
  const [busy, setBusy] = useState("");
  const [isPending, startTransition] = useTransition();

  const del = (id: string, nom: string) => {
    if (!confirm(`Supprimer « ${nom} » ?`)) return;
    setBusy(id);
    startTransition(async () => {
      await deleteRealisation(id);
      setBusy("");
      router.refresh();
    });
  };

  return (
    <div className="a-table-wrap">
      <table className="a-table">
        <thead>
          <tr>
            <th>Photo</th>
            <th>Nom</th>
            <th>Catégorie</th>
            <th>Lieu</th>
            <th>Année</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => {
            const rowBusy = busy === r.id && isPending;
            return (
              <tr key={`${r.source}-${r.id}`} aria-busy={rowBusy || undefined}>
                <td>
                  {r.images?.[0] ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={r.images[0]} alt="" className="a-thumb" loading="lazy" width={120} height={90} />
                  ) : (
                    <span className="a-thumb empty" />
                  )}
                </td>
                <td>
                  <strong>{r.nom}</strong>
                  {r.source === "maison" && <span className="a-tag">Maison vendue</span>}
                </td>
                <td>{r.categorie}</td>
                <td>{r.lieu || "-"}</td>
                <td>{r.annee || "-"}</td>
                <td className="a-row-actions">
                  {r.source === "maison" ? (
                    <Link className="a-btn small" href={`/console-x7k2/maisons/${r.id}`} prefetch>
                      Modifier la maison
                    </Link>
                  ) : (
                    <>
                      <Link className="a-btn small" href={`/console-x7k2/realisations/${r.id}`} prefetch>
                        Modifier
                      </Link>
                      <button
                        className="a-btn small danger"
                        onClick={() => del(r.id, r.nom)}
                        disabled={rowBusy}
                      >
                        {rowBusy ? "…" : "Supprimer"}
                      </button>
                    </>
                  )}
                </td>
              </tr>
            );
          })}
          {!rows.length && (
            <tr>
              <td colSpan={6} className="a-empty">Aucune réalisation.</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

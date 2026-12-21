"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { STATUTS } from "../../../../lib/adminSchemas";
import { setMaisonStatut, deleteMaison } from "../../actions";

const LABEL: Record<string, string> = {
  disponible: "Disponible",
  sur_plan: "Sur plan",
  reservee: "Réservée",
  vendue: "Vendue",
};

export default function MaisonsTable({ rows }: { rows: any[] }) {
  const router = useRouter();
  const [busy, setBusy] = useState("");
  const [isPending, startTransition] = useTransition();

  const changeStatut = (id: string, statut: string, nom: string) => {
    if (
      statut === "vendue" &&
      !confirm(`« ${nom} » sera retirée du catalogue et ajoutée aux réalisations. Confirmer ?`)
    ) {
      router.refresh();
      return;
    }
    setBusy(id);
    startTransition(async () => {
      await setMaisonStatut(id, statut);
      setBusy("");
      router.refresh();
    });
  };

  const del = (id: string, nom: string) => {
    if (!confirm(`Supprimer définitivement « ${nom} » ?`)) return;
    setBusy(id);
    startTransition(async () => {
      await deleteMaison(id);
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
            <th>Prix</th>
            <th>Statut</th>
            <th>Date</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((m) => {
            const rowBusy = busy === m.id && isPending;
            return (
              <tr key={m.id} aria-busy={rowBusy || undefined}>
                <td>
                  {m.images?.[0] ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={m.images[0]}
                      alt=""
                      className="a-thumb"
                      loading="lazy"
                      width={120}
                      height={90}
                    />
                  ) : (
                    <span className="a-thumb empty" />
                  )}
                </td>
                <td>
                  <strong>{m.nom}</strong>
                  <br />
                  <small>{m.localisation}</small>
                </td>
                <td>{m.prix ? `${m.prix.toLocaleString("fr-FR")} FCFA` : "-"}</td>
                <td>
                  <select
                    className="a-select"
                    value={m.statut}
                    disabled={rowBusy}
                    onChange={(e) => changeStatut(m.id, e.target.value, m.nom)}
                    aria-label={`Statut de ${m.nom}`}
                  >
                    {STATUTS.map((s) => (
                      <option key={s} value={s}>
                        {LABEL[s]}
                      </option>
                    ))}
                  </select>
                </td>
                <td>{m.date_vente || "-"}</td>
                <td className="a-row-actions">
                  <Link className="a-btn small" href={`/console-x7k2/maisons/${m.id}`} prefetch>
                    Modifier
                  </Link>
                  <button
                    className="a-btn small danger"
                    onClick={() => del(m.id, m.nom)}
                    disabled={rowBusy}
                  >
                    {rowBusy ? "…" : "Supprimer"}
                  </button>
                </td>
              </tr>
            );
          })}
          {!rows.length && (
            <tr>
              <td colSpan={6} className="a-empty">
                Aucune maison.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

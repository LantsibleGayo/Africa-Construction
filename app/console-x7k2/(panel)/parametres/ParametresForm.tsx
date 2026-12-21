"use client";

import Link from "next/link";
import { useState } from "react";
import { saveParametres } from "../../actions";

export default function ParametresForm({ initial }: { initial: Record<string, string> }) {
  const [v, setV] = useState(initial.afficher_vendues === "true");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [saving, setSaving] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    const res = await saveParametres({ afficher_vendues: v ? "true" : "false" });
    setSaving(false);
    if (res?.ok) setMsg({ ok: true, text: "Paramètres enregistrés." });
    else setMsg({ ok: false, text: (res && "error" in res && res.error) || "Erreur lors de l'enregistrement." });
  };

  const isAuthError = msg && !msg.ok && msg.text.toLowerCase().includes("session");

  return (
    <form className="admin-form" onSubmit={submit}>
      {msg && (
        <p className={msg.ok ? "a-success" : "a-error"} role="status">
          {msg.text} {isAuthError && <Link href="/console-x7k2/login" className="a-link">Se reconnecter</Link>}
        </p>
      )}
      <label className="a-check">
        <input type="checkbox" checked={v} onChange={(e) => setV(e.target.checked)} />
        Afficher les maisons vendues dans le catalogue (avec l'étiquette « Vendue »)
      </label>
      <p className="a-hint">
        Désactivé par défaut : les maisons vendues passent dans la section Réalisations.
      </p>
      <button className="a-btn primary" type="submit" disabled={saving}>
        {saving ? "Enregistrement…" : "Enregistrer"}
      </button>
    </form>
  );
}

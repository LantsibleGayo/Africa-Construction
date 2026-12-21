"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { realisationSchema, slugify, errorsFrom, CATEGORIES } from "../../../../lib/adminSchemas";
import { saveRealisation } from "../../actions";

const ImageUpload = dynamic(() => import("../../../../components/admin/ImageUpload"), {
  ssr: false,
  loading: () => <div className="a-drop" aria-hidden="true">Chargement de l'uploader…</div>,
});

const EMPTY = {
  nom: "", slug: "", categorie: "Bâtiment", lieu: "", annee: "",
  duree: "", client: "", etendue: "", description: "", details: "", images: [] as string[],
};

export default function RealisationForm({ initial, id }: { initial?: any; id?: string }) {
  const router = useRouter();
  const [f, setF] = useState(() => ({
    ...EMPTY,
    ...(initial
      ? { ...initial, annee: initial.annee ? String(initial.annee) : "", images: initial.images || [] }
      : {}),
  }));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState<{ ok?: boolean; text: string } | null>(null);
  const [saving, setSaving] = useState(false);
  const dirty = useRef(false);

  useEffect(() => {
    const h = (e: BeforeUnloadEvent) => { if (dirty.current) e.preventDefault(); };
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, []);

  const set = (k: string, v: any) => {
    dirty.current = true;
    setF((p) => ({ ...p, [k]: v }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: "" }));
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    const allowed = new Set(Object.keys(realisationSchema.shape));
    const base = Object.fromEntries(Object.entries(f).filter(([k]) => allowed.has(k)));
    const payload = {
      ...base,
      slug: f.slug || slugify(f.nom),
      annee: f.annee ? Number(f.annee) : null,
    };
    const parsed = realisationSchema.safeParse(payload);
    if (!parsed.success) {
      setErrors(errorsFrom(parsed.error.issues as any));
      setMsg({ ok: false, text: "Veuillez corriger les champs signalés." });
      return;
    }
    setSaving(true);
    const res = await saveRealisation(id ?? null, parsed.data);
    setSaving(false);
    if (res.ok) {
      dirty.current = false;
      setMsg({ ok: true, text: "Réalisation enregistrée." });
      router.push("/console-x7k2/realisations");
      router.refresh();
    } else if (res.errors) {
      const o: Record<string, string> = {};
      res.errors.forEach((er: any) => { const k = String(er.path[0]); if (!o[k]) o[k] = er.message; });
      setErrors(o);
      setMsg({ ok: false, text: "Veuillez corriger les champs signalés." });
    } else {
      setMsg({ ok: false, text: res.error || "Erreur." });
    }
  };

  const err = (k: string) => errors[k];
  const field = ({ label, k, type = "text", placeholder = "", textarea = false }: any) => (
    <div className={`a-field ${err(k) ? "invalid" : ""}`}>
      <label htmlFor={`r-${k}`}>{label}</label>
      {textarea ? (
        <textarea id={`r-${k}`} rows={4} value={f[k]} placeholder={placeholder}
          onChange={(e) => set(k, e.target.value)} aria-invalid={!!err(k)} />
      ) : (
        <input id={`r-${k}`} type={type} value={f[k]} placeholder={placeholder}
          onChange={(e) => set(k, e.target.value)} aria-invalid={!!err(k)} />
      )}
      {err(k) && <small className="a-error">{err(k)}</small>}
    </div>
  );

  const isAuthError = !!msg && !msg.ok && msg.text.toLowerCase().includes("session");

  return (
    <form className="admin-form" onSubmit={submit} noValidate>
      {msg && (
        <p className={msg.ok ? "a-success" : "a-error"} role="status" aria-live="polite">
          {msg.text} {isAuthError && <Link href="/console-x7k2/login" className="a-link">Se reconnecter</Link>}
        </p>
      )}

      <div className="a-grid2">
        {field({ label: "Nom du projet *", k: "nom", placeholder: "Ex. Immeuble résidentiel" })}
        <div className={`a-field ${err("slug") ? "invalid" : ""}`}>
          <label htmlFor="r-slug">Slug (URL) *</label>
          <input id="r-slug" value={f.slug} placeholder={slugify(f.nom) || "auto"}
            onChange={(e) => set("slug", e.target.value)} aria-invalid={!!err("slug")} />
          {err("slug") && <small className="a-error">{err("slug")}</small>}
        </div>
        <div className={`a-field ${err("categorie") ? "invalid" : ""}`}>
          <label htmlFor="r-cat">Catégorie *</label>
          <select id="r-cat" value={f.categorie} onChange={(e) => set("categorie", e.target.value)}>
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        {field({ label: "Lieu", k: "lieu", placeholder: "Lomé" })}
        <div className={`a-field ${err("annee") ? "invalid" : ""}`}>
          <label htmlFor="r-annee">Année</label>
          <input id="r-annee" type="number" min={1990} max={2100} value={f.annee}
            onChange={(e) => set("annee", e.target.value)} />
          {err("annee") && <small className="a-error">{err("annee")}</small>}
        </div>
        {field({ label: "Durée des travaux", k: "duree", placeholder: "8 mois" })}
        {field({ label: "Client / maître d'ouvrage", k: "client", placeholder: "Optionnel" })}
        {field({ label: "Étendue", k: "etendue", placeholder: "1 200 m² - R+4" })}
      </div>

      {field({ label: "Description des travaux", k: "description", textarea: true, placeholder: "Ce qui a été réalisé…" })}
      {field({ label: "Résultats", k: "details", textarea: true, placeholder: "Bilan du projet…" })}

      <div className="a-field">
        <label>Photos</label>
        <ImageUpload kind="realisations" folder={id || "brouillon"} images={f.images}
          onChange={(urls) => set("images", urls)} />
      </div>

      <div className="a-form-actions">
        <button className="a-btn primary" type="submit" disabled={saving}>
          {saving ? "Enregistrement…" : "Enregistrer"}
        </button>
        <Link className="a-btn" href="/console-x7k2/realisations" prefetch>Annuler</Link>
      </div>
    </form>
  );
}

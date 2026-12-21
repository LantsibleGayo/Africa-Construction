"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { maisonSchema, slugify, errorsFrom, STATUTS } from "../../../../lib/adminSchemas";
import { saveMaison, listMaisonSlugs } from "../../actions";

const ImageUpload = dynamic(() => import("../../../../components/admin/ImageUpload"), {
  ssr: false,
  loading: () => <div className="a-drop" aria-hidden="true">Chargement de l'uploader…</div>,
});

const LABELS: Record<string, string> = {
  disponible: "Disponible", sur_plan: "Sur plan", reservee: "Réservée", vendue: "Vendue",
};

const EMPTY = {
  nom: "", slug: "", type: "", statut: "disponible", prix: "",
  localisation: "", terrain: "", chambres: "", salles_de_bain: "",
  etages: "", materiaux: "", description: "",
  equipements: [] as string[], images: [] as string[], date_vente: "",
};

function priceMask(v: string) {
  const digits = v.replace(/\D/g, "").slice(0, 12);
  return digits ? Number(digits).toLocaleString("fr-FR") : "";
}

export default function MaisonForm({ initial, id }: { initial?: any; id?: string }) {
  const router = useRouter();
  const [f, setF] = useState(() => ({
    ...EMPTY,
    ...(initial
      ? {
          ...initial,
          prix: initial.prix ? Number(initial.prix).toLocaleString("fr-FR") : "",
          equipements: initial.equipements || [],
          images: initial.images || [],
        }
      : {}),
  }));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState<{ ok?: boolean; text: string } | null>(null);
  const [saving, setSaving] = useState(false);
  const [slugNote, setSlugNote] = useState("");
  const slugsRef = useRef<{ id: string; slug: string }[]>([]);
  const dirty = useRef(false);

  useEffect(() => {
    listMaisonSlugs().then((l) => { slugsRef.current = l; }).catch(() => {});
  }, []);

  useEffect(() => {
    const h = (e: BeforeUnloadEvent) => {
      if (dirty.current) e.preventDefault();
    };
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, []);

  const set = (k: string, v: any) => {
    dirty.current = true;
    setF((p) => ({ ...p, [k]: v }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: "" }));
  };

  const setEquip = (i: number, v: string) =>
    set("equipements", f.equipements.map((x, j) => (j === i ? v : x)));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    const base = slugify(f.nom) || "maison";
    const taken = new Set(slugsRef.current.filter((s) => s.slug !== initial?.slug).map((s) => s.slug));
    let slug = base;
    for (let n = 2; taken.has(slug); n++) slug = `${base}-${n}`;
    setSlugNote(slug !== base ? `Slug « ${slug} » généré automatiquement (nom déjà utilisé).` : "");
    const allowed = new Set(Object.keys(maisonSchema.shape));
    const filtered = Object.fromEntries(Object.entries(f).filter(([k]) => allowed.has(k)));
    const payload = {
      ...filtered,
      slug,
      prix: f.prix ? Number(f.prix.replace(/\s/g, "")) : null,
      date_vente: f.statut === "vendue" ? f.date_vente || new Date().toISOString().slice(0, 10) : "",
    };
    const parsed = maisonSchema.safeParse(payload);
    if (!parsed.success) {
      setErrors(errorsFrom(parsed.error.issues as any));
      setMsg({ ok: false, text: "Veuillez corriger les champs signalés." });
      return;
    }
    setSaving(true);
    const res = await saveMaison(id ?? null, parsed.data);
    setSaving(false);
    if (res.ok) {
      dirty.current = false;
      setMsg({ ok: true, text: "Maison enregistrée." });
      router.push("/console-x7k2/maisons");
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
  const field = ({ label, k, type = "text", placeholder = "", textarea = false, hint = "" }: any) => (
    <div className={`a-field ${err(k) ? "invalid" : ""}`} key={k}>
      <label htmlFor={`m-${k}`}>{label}</label>
      {textarea ? (
        <textarea id={`m-${k}`} rows={4} value={f[k]} placeholder={placeholder}
          onChange={(e) => set(k, e.target.value)} aria-invalid={!!err(k)} />
      ) : (
        <input id={`m-${k}`} type={type} value={f[k]} placeholder={placeholder}
          onChange={(e) => set(k, e.target.value)} aria-invalid={!!err(k)} />
      )}
      {hint && !err(k) && <small>{hint}</small>}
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
        {field({ label: "Nom de la maison *", k: "nom", placeholder: "Ex. Villa Les Cocotiers" })}
        <div className={`a-field ${err("type") ? "invalid" : ""}`}>
          <label htmlFor="m-type">Type</label>
          <input id="m-type" value={f.type} placeholder="Villa, duplex, bungalow…"
            onChange={(e) => set("type", e.target.value)} />
        </div>
      </div>

      <div className="a-grid2">
        <div className={`a-field ${err("statut") ? "invalid" : ""}`}>
          <label htmlFor="m-statut">Statut *</label>
          <select id="m-statut" value={f.statut} onChange={(e) => set("statut", e.target.value)}>
            {STATUTS.map((s) => <option key={s} value={s}>{LABELS[s]}</option>)}
            {f.statut && !STATUTS.includes(f.statut as any) && (
              <option value={f.statut}>{f.statut}</option>
            )}
          </select>
          {err("statut") && <small className="a-error">{err("statut")}</small>}
        </div>
        <div className={`a-field ${err("prix") ? "invalid" : ""}`}>
          <label htmlFor="m-prix">Prix (FCFA)</label>
          <input id="m-prix" inputMode="numeric" value={f.prix} placeholder="85 000 000"
            onChange={(e) => set("prix", priceMask(e.target.value))} aria-invalid={!!err("prix")} />
          {err("prix") && <small className="a-error">{err("prix")}</small>}
        </div>
        {field({ label: "Localisation", k: "localisation", placeholder: "Lomé - Bè-Kpota" })}
        {field({ label: "Surface du terrain", k: "terrain", placeholder: "300 m²" })}
        {field({ label: "Chambres", k: "chambres", placeholder: "5" })}
        {field({ label: "Salles de bain", k: "salles_de_bain", placeholder: "3" })}
        {field({ label: "Étages", k: "etages", placeholder: "R+1" })}
      </div>

      {slugNote && <p className="a-hint">{slugNote}</p>}

      {field({ label: "Matériaux", k: "materiaux", placeholder: "Béton, parpaing, tôle…" })}

      {f.statut === "vendue" && (
        <div className={`a-field ${err("date_vente") ? "invalid" : ""}`}>
          <label htmlFor="m-date">Date de vente</label>
          <input id="m-date" type="date" value={f.date_vente}
            onChange={(e) => set("date_vente", e.target.value)} />
        </div>
      )}

      {field({ label: "Description", k: "description", textarea: true, placeholder: "Décrivez la maison…" })}

      <fieldset className="a-field">
        <legend>Équipements</legend>
        {f.equipements.map((eq, i) => (
          <div className="a-equip-row" key={i}>
            <input value={eq} placeholder="Ex. Piscine, garage double…"
              onChange={(e) => setEquip(i, e.target.value)} aria-label={`Équipement ${i + 1}`} />
            <button type="button" className="a-btn small danger"
              onClick={() => set("equipements", f.equipements.filter((_, j) => j !== i))}>✕</button>
          </div>
        ))}
        <button type="button" className="a-btn small"
          onClick={() => set("equipements", [...f.equipements, ""])}>+ Ajouter un équipement</button>
      </fieldset>

      <div className="a-field">
        <label>Photos</label>
        <ImageUpload kind="maisons" folder={id || "brouillon"} images={f.images}
          onChange={(urls) => set("images", urls)} />
      </div>

      <div className="a-form-actions">
        <button className="a-btn primary" type="submit" disabled={saving}>
          {saving ? "Enregistrement…" : "Enregistrer"}
        </button>
        <Link className="a-btn" href="/console-x7k2/maisons" prefetch>Annuler</Link>
      </div>
    </form>
  );
}

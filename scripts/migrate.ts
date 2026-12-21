// Migration des données statiques vers Supabase.
// Usage : npx tsx scripts/migrate.ts
// Requiert NEXT_PUBLIC_SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY dans .env.local
try {
  process.loadEnvFile(".env.local");
} catch {}
import { createClient } from "@supabase/supabase-js";
import { houses } from "../lib/houses";
import { realisations } from "../data/realisations";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error("Variables Supabase manquantes (.env.local)");
  process.exit(1);
}
const sb = createClient(url, key, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const fmt = (p: string) => {
  const n = Number(p.replace(/[^\d]/g, ""));
  return n || null;
};

async function main() {
  for (const h of houses) {
    const surface = h.surface.match(/[\d\s]+/);
    const terrain = "";
    const rooms = parseInt(h.rooms) || null;
    const { error } = await sb.from("maisons").upsert(
      {
        nom: h.name,
        slug: h.slug,
        type: "",
        statut: "disponible",
        prix: fmt(h.price),
        localisation: h.city,
        surface: h.surface,
        terrain,
        chambres: rooms ? String(rooms) : "",
        salles_de_bain: "",
        etages: "",
        delai: "",
        materiaux: "",
        description: h.desc,
        equipements: [],
        images: h.shots.filter((s) => s.startsWith("/")).map((s) => s),
        date_vente: null,
      },
      { onConflict: "slug" }
    );
    if (error) console.error("maison", h.slug, error.message);
    else console.log("maison ok:", h.slug);
  }

  for (const r of realisations) {
    const { error } = await sb.from("realisations").upsert(
      {
        nom: r.name,
        slug: r.slug,
        categorie: r.categorie,
        lieu: r.lieu,
        annee: parseInt(r.annee) || null,
        duree: r.duree,
        client: r.client || "",
        etendue: r.etendue,
        description: r.description,
        details: r.resultats,
        images: r.images,
      },
      { onConflict: "slug" }
    );
    if (error) console.error("realisation", r.slug, error.message);
    else console.log("realisation ok:", r.slug);
  }
  console.log("Migration terminée.");
}

main();

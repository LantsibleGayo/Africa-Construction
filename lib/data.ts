import { createServiceClient, isSupabaseConfigured } from "./supabase/server";
import { houses, houseCarouselItems, type CarouselItem as HouseCarouselItem } from "./houses";
import {
  realisations,
  realisationCarouselItems,
  type CarouselItem as ProjectCarouselItem,
} from "../data/realisations";

export type { HouseCarouselItem, ProjectCarouselItem };

// ---------- helpers ----------
const fmtPrice = (n?: number | null) =>
  n ? `${n.toLocaleString("fr-FR").replace(/ /g, " ")} FCFA` : "Prix sur demande";

const STATUT_LABEL: Record<string, string> = {
  disponible: "À vendre",
  sur_plan: "Sur plan",
  reservee: "Réservée",
  vendue: "Vendue",
};

const GRADIENTS = [
  "linear-gradient(160deg,#f7801e 0%,#7a2d00 55%,#0a1a33 130%)",
  "linear-gradient(160deg,#1d3a6e 0%,#0a1a33 60%,#f7801e 140%)",
  "linear-gradient(160deg,#2e7d4f 0%,#0a1a33 65%,#f7801e 150%)",
  "linear-gradient(160deg,#6a3d9a 0%,#0a1a33 60%,#f7801e 140%)",
  "linear-gradient(160deg,#8a5a2b 0%,#0a1a33 65%,#f7801e 150%)",
  "linear-gradient(160deg,#b3372f 0%,#0a1a33 60%,#f7801e 140%)",
];
const gradientFor = (slug: string) =>
  GRADIENTS[[...slug].reduce((a, c) => a + c.charCodeAt(0), 0) % GRADIENTS.length];

// ---------- types DB ----------
interface DbMaison {
  id: string; nom: string; slug: string; type: string; statut: string;
  prix: number | null; localisation: string; surface: string; terrain: string;
  chambres: string; salles_de_bain: string; etages: string; delai: string;
  materiaux: string; description: string; equipements: string[] | null;
  images: string[] | null; date_vente: string | null;
}
interface DbRealisation {
  id: string; nom: string; slug: string; categorie: string; lieu: string;
  annee: number | null; duree: string; client: string; etendue: string;
  description: string; details: string; images: string[] | null;
}

function maisonToHouse(m: DbMaison) {
  const images = m.images?.length ? m.images : [];
  return {
    id: m.id,
    slug: m.slug,
    name: m.nom,
    type: m.type || "Maison",
    city: m.localisation || "Lomé",
    price: fmtPrice(m.prix),
    surface: m.surface || "-",
    rooms: m.chambres ? `${m.chambres} pièces` : "-",
    status: STATUT_LABEL[m.statut] || m.statut,
    gradient: gradientFor(m.slug),
    shots: images.length ? images : [gradientFor(m.slug)],
    desc: m.description,
    statut: m.statut,
    dateVente: m.date_vente,
    images,
    prix: m.prix,
    terrain: m.terrain,
    chambres: m.chambres,
    sallesDeBain: m.salles_de_bain,
    etages: m.etages,
    delai: m.delai,
    materiaux: m.materiaux,
    equipements: m.equipements || [],
  };
}

function maisonToCarousel(m: DbMaison): HouseCarouselItem {
  const h = maisonToHouse(m);
  return {
    id: h.id as unknown as number,
    name: h.name,
    slug: h.slug,
    gradient: h.gradient,
    image: h.images[0],
    badge: h.status,
    line2: h.price,
    ctaLabel: "Voir les détails",
    detailHref: `/produits/${h.slug}`,
    payload: h,
  };
}

// Une maison vendue → format projet (carrousel + page détail réalisations)
function maisonToProject(m: DbMaison) {
  const h = maisonToHouse(m);
  const annee = m.date_vente ? String(new Date(m.date_vente).getFullYear()) : "";
  return {
    id: `maison-${m.id}`,
    slug: `maison-${m.slug}`,
    maisonId: m.id,
    name: m.nom,
    categorie: "Bâtiment",
    lieu: m.localisation || "Lomé",
    annee,
    statut: "Vendue",
    duree: "",
    client: "",
    etendue: m.surface ? `${m.surface} - ${m.etages || ""}`.trim() : "",
    description: m.description,
    resultats: "Maison livrée et vendue à son acquéreur.",
    gradient: h.gradient,
    images: h.images.length ? h.images : ["/images/placeholder.jpg"],
    source: "maison" as const,
  };
}

function realisationToProject(r: DbRealisation) {
  return {
    id: r.id,
    slug: r.slug,
    maisonId: null,
    name: r.nom,
    categorie: r.categorie,
    lieu: r.lieu,
    annee: r.annee ? String(r.annee) : "",
    statut: "Livré",
    duree: r.duree,
    client: r.client,
    etendue: r.etendue,
    description: r.description,
    resultats: r.details,
    gradient: r.images?.[0] ? "" : gradientFor(r.slug),
    images: r.images?.length ? r.images : ["/images/placeholder.jpg"],
    source: "realisations" as const,
  };
}

function realisationToCarousel(p: ReturnType<typeof realisationToProject>): ProjectCarouselItem {
  return {
    id: p.slug,
    name: p.name,
    slug: p.slug,
    gradient: p.gradient || gradientFor(p.slug),
    image: p.images[0],
    badge: p.categorie,
    line2: `${p.lieu}${p.annee ? ` - ${p.annee}` : ""}`,
    detailHref: `/realisations/${p.slug}`,
  };
}

async function getParametre(cle: string, def: string) {
  const sb = createServiceClient();
  if (!sb) return def;
  const { data } = await sb.from("parametres").select("valeur").eq("cle", cle).maybeSingle();
  return data?.valeur ?? def;
}

// ---------- API publique ----------
export async function getMaisonCarouselItems(): Promise<HouseCarouselItem[]> {
  const sb = createServiceClient();
  if (!sb) return houseCarouselItems;
  const afficherVendues = (await getParametre("afficher_vendues", "false")) === "true";
  let q = sb.from("maisons").select("*").order("created_at");
  if (!afficherVendues) q = q.neq("statut", "vendue");
  const { data, error } = await q;
  if (error || !data?.length) return houseCarouselItems;
  return (data as DbMaison[]).map(maisonToCarousel);
}

export async function getRealisationCarouselItems(): Promise<ProjectCarouselItem[]> {
  const sb = createServiceClient();
  if (!sb) return realisationCarouselItems;
  const [{ data: reals }, { data: vendues }] = await Promise.all([
    sb.from("realisations").select("*").order("annee", { ascending: false }),
    sb.from("maisons").select("*").eq("statut", "vendue"),
  ]);
  if ((reals?.length ?? 0) + (vendues?.length ?? 0) === 0)
    return realisationCarouselItems;
  const projects = [
    ...(vendues ?? []).map((m) => maisonToProject(m as DbMaison)),
    ...((reals ?? []) as DbRealisation[]).map(realisationToProject),
  ].sort((a, b) => (b.annee || "0").localeCompare(a.annee || "0"));
  return projects.map(realisationToCarousel);
}

export async function getRealisationBySlug(slug: string) {
  const sb = createServiceClient();
  if (!sb) return realisations.find((r) => r.slug === slug) ?? null;
  if (slug.startsWith("maison-")) {
    const { data } = await sb.from("maisons").select("*").eq("slug", slug.slice(7)).maybeSingle();
    return data ? maisonToProject(data as DbMaison) : null;
  }
  const { data } = await sb.from("realisations").select("*").eq("slug", slug).maybeSingle();
  return data ? realisationToProject(data as DbRealisation) : null;
}

export async function getRealisationSlugs(): Promise<string[]> {
  const sb = createServiceClient();
  if (!sb) return realisations.map((r) => r.slug);
  const [{ data: reals }, { data: vendues }] = await Promise.all([
    sb.from("realisations").select("slug"),
    sb.from("maisons").select("slug").eq("statut", "vendue"),
  ]);
  return [
    ...(reals ?? []).map((r) => r.slug),
    ...(vendues ?? []).map((m) => `maison-${m.slug}`),
  ];
}

export async function getMaisonBySlugForModal(slug: string) {
  const items = await getMaisonCarouselItems();
  return items.find((i) => i.slug === slug)?.payload ?? null;
}

export async function getMaisonSlugs(): Promise<string[]> {
  const sb = createServiceClient();
  if (!sb) return houses.map((h) => h.slug);
  const { data } = await sb.from("maisons").select("slug");
  return (data ?? []).map((m: any) => m.slug);
}

// Détail complet d'une maison (page /produits/[slug])
export async function getMaisonBySlug(slug: string) {
  const sb = createServiceClient();
  if (!sb) {
    const h = houses.find((x) => x.slug === slug);
    if (!h) return null;
    return {
      id: String(h.id), slug: h.slug, name: h.name, type: "Maison",
      statut: "disponible", statutLabel: h.status, city: h.city, price: h.price,
      surface: h.surface, terrain: "", chambres: h.rooms, sallesDeBain: "",
      etages: "", delai: "", materiaux: "", description: h.desc,
      equipements: [] as string[], images: h.shots.filter((s) => s.startsWith("/") || s.startsWith("http")),
      dateVente: null as string | null, gradient: h.gradient,
    };
  }
  const { data } = await sb.from("maisons").select("*").eq("slug", slug).maybeSingle();
  if (!data) return null;
  const h = maisonToHouse(data as DbMaison);
  return {
    ...h,
    description: h.desc,
    statutLabel: h.status,
    type: (data as DbMaison).type || "Maison",
    prixNumber: h.prix,
  };
}

export { isSupabaseConfigured };

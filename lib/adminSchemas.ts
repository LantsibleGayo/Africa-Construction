import { z } from "zod";

export const STATUTS = ["disponible", "vendue"] as const;
export const CATEGORIES = ["Bâtiment", "Route", "Éducation", "Ouvrage d'art", "Autre"] as const;

const str = (max = 500) => z.string().trim().max(max);
const optStr = (max = 500) => str(max).optional().or(z.literal(""));

export const maisonSchema = z.object({
  nom: z.string().trim().min(2, "Entrez le nom de la maison").max(120),
  slug: z.string().trim().min(2).max(140).regex(/^[a-z0-9-]+$/, "Slug invalide (minuscules, chiffres, tirets)"),
  type: optStr(80),
  statut: z.enum(STATUTS),
  prix: z.number().int().min(0).max(1e12).nullable(),
  localisation: optStr(160),
  surface: optStr(60),
  terrain: optStr(60),
  chambres: optStr(20),
  salles_de_bain: optStr(20),
  etages: optStr(20),
  delai: optStr(80),
  materiaux: optStr(200),
  description: optStr(3000),
  equipements: z.array(z.string().trim().min(1).max(120)).max(50),
  images: z.array(z.string().url().max(600)).max(30),
  date_vente: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date invalide").or(z.literal("")).nullable(),
}).strict();

export const realisationSchema = z.object({
  nom: z.string().trim().min(2, "Entrez le nom du projet").max(120),
  slug: z.string().trim().min(2).max(140).regex(/^[a-z0-9-]+$/, "Slug invalide (minuscules, chiffres, tirets)"),
  categorie: z.enum(CATEGORIES),
  lieu: optStr(160),
  annee: z.number().int().min(1990).max(2100).nullable(),
  duree: optStr(60),
  client: optStr(160),
  etendue: optStr(160),
  description: optStr(3000),
  details: optStr(3000),
  images: z.array(z.string().url().max(600)).max(30),
}).strict();

export function slugify(s: string) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120);
}

export function errorsFrom(issues: { path: PropertyKey[]; message: string }[]) {
  const o: Record<string, string> = {};
  issues.forEach((i) => {
    const k = String(i.path[0]);
    if (!o[k]) o[k] = i.message;
  });
  return o;
}

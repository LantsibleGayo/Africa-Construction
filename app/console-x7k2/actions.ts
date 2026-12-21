"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { createServiceClient } from "../../lib/supabase/server";
import { getAdminUser } from "../../lib/supabase/session";
import { maisonSchema, realisationSchema, slugify } from "../../lib/adminSchemas";

async function requireAdmin() {
  const user = await getAdminUser();
  if (!user) throw new Error("Non autorisé");
  return user;
}

const unauthorized = () =>
  ({ ok: false as const, error: "Session expirée ou non autorisée. Reconnectez-vous." });

async function ensureAdmin() {
  try {
    await requireAdmin();
    return null;
  } catch {
    return unauthorized();
  }
}

const revalidatePublic = () => {
  revalidatePath("/");
  revalidatePath("/catalogue");
  revalidatePath("/realisations", "layout");
};

// Supprime du storage les fichiers qui ne sont plus référencés après une sauvegarde
async function cleanupOrphanImages(sb: any, table: string, id: string | null, keep: string[]) {
  if (!id) return;
  const { data: old } = await sb.from(table).select("images").eq("id", id).maybeSingle();
  const oldUrls: string[] = old?.images || [];
  const keepSet = new Set(keep);
  const url0 = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
  const paths = oldUrls
    .filter((u) => u.startsWith(url0) && !keepSet.has(u))
    .map((u) => u.split("/images/")[1])
    .filter(Boolean);
  if (paths.length) await sb.storage.from("images").remove(paths);
}

// ---------- Auth ----------
const loginHits = new Map<string, number[]>();
const LOGIN_WINDOW = 10 * 60 * 1000;
const LOGIN_MAX = 5;

async function loginRateLimited(email: string) {
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const key = `${ip}|${email.toLowerCase()}`;
  const now = Date.now();
  const arr = (loginHits.get(key) || []).filter((t) => now - t < LOGIN_WINDOW);
  if (arr.length >= LOGIN_MAX) {
    loginHits.set(key, arr);
    return true;
  }
  arr.push(now);
  loginHits.set(key, arr);
  return false;
}

export async function adminLogin(email: string, password: string) {
  try {
    if (await loginRateLimited(String(email || ""))) {
      return { ok: false, error: "Trop de tentatives. Réessayez dans quelques minutes." };
    }
    const sb = await (await import("../../lib/supabase/session")).createSessionClient();
    const { data, error } = await sb.auth.signInWithPassword({ email, password });
    if (error) {
      console.error("[admin login]", error.message);
      const msg = /fetch failed|network|timeout|failed to fetch/i.test(error.message)
        ? "Impossible de joindre Supabase. Vérifiez la connexion internet puis réessayez."
        : "E-mail ou mot de passe incorrect.";
      return { ok: false, error: msg };
    }
    const emailOk =
      data.user?.email?.toLowerCase() === process.env.ADMIN_EMAIL?.toLowerCase();
    if (!emailOk) {
      await sb.auth.signOut();
      return { ok: false, error: "E-mail ou mot de passe incorrect." };
    }
  } catch (e) {
    if (e && typeof e === "object" && "digest" in e) throw e; // NEXT_REDIRECT
    console.error("[admin login] exception", e);
    return { ok: false, error: "Erreur de connexion. Vérifiez la connexion internet / Supabase." };
  }
  redirect("/console-x7k2");
}

export async function adminLogout() {
  const sb = await (await import("../../lib/supabase/session")).createSessionClient();
  await sb.auth.signOut();
  redirect("/console-x7k2/login");
}

// ---------- Maisons ----------
export async function saveMaison(id: string | null, raw: unknown) {
  const authErr = await ensureAdmin();
  if (authErr) return authErr;
  const parsed = maisonSchema.safeParse(raw);
  if (!parsed.success)
    return { ok: false, errors: parsed.error.issues.map((i) => ({ path: i.path, message: i.message })) };
  const d = parsed.data;
  const sb = createServiceClient()!;
  const row = {
    ...d,
    slug: slugify(d.slug || d.nom),
    prix: d.prix || null,
    date_vente: d.statut === "vendue" ? d.date_vente || new Date().toISOString().slice(0, 10) : null,
    equipements: d.equipements.filter(Boolean),
    images: d.images.filter(Boolean),
  };
  const q = id
    ? sb.from("maisons").update(row).eq("id", id)
    : sb.from("maisons").insert(row);
  const { error } = await q;
  if (error) {
    console.error("[saveMaison]", error.message);
    const msg = error.message.includes("duplicate")
      ? "Ce slug existe déjà."
      : /fetch failed|network|timeout/i.test(error.message)
        ? "Connexion à la base de données impossible. Vérifiez la connexion internet / Supabase."
        : "Erreur lors de l'enregistrement.";
    return { ok: false, error: msg };
  }
  if (id) await cleanupOrphanImages(sb, "maisons", id, row.images);
  revalidatePublic();
  return { ok: true };
}

export async function deleteMaison(id: string) {
  const authErr = await ensureAdmin();
  if (authErr) return authErr;
  const sb = createServiceClient()!;
  const { data: m } = await sb.from("maisons").select("images").eq("id", id).single();
  await sb.from("maisons").delete().eq("id", id);
  // suppression des fichiers storage
  const paths = (m?.images || []).map((u: string) => u.split("/images/")[1]).filter(Boolean);
  if (paths.length) await sb.storage.from("images").remove(paths);
  revalidatePublic();
  return { ok: true };
}

export async function setMaisonStatut(id: string, statut: string) {
  const authErr = await ensureAdmin();
  if (authErr) return authErr;
  const parsed = maisonSchema.shape.statut.safeParse(statut);
  if (!parsed.success) return { ok: false, error: "Statut invalide." };
  const sb = createServiceClient()!;
  const patch: Record<string, unknown> = { statut };
  if (statut === "vendue") {
    const { data } = await sb.from("maisons").select("date_vente").eq("id", id).single();
    patch.date_vente = data?.date_vente || new Date().toISOString().slice(0, 10);
  } else patch.date_vente = null;
  const { error } = await sb.from("maisons").update(patch).eq("id", id);
  if (error) return { ok: false, error: "Erreur." };
  revalidatePublic();
  return { ok: true };
}

// ---------- Réalisations ----------
export async function saveRealisation(id: string | null, raw: unknown) {
  const authErr = await ensureAdmin();
  if (authErr) return authErr;
  const parsed = realisationSchema.safeParse(raw);
  if (!parsed.success)
    return { ok: false, errors: parsed.error.issues.map((i) => ({ path: i.path, message: i.message })) };
  const d = parsed.data;
  const sb = createServiceClient()!;
  const row = {
    ...d,
    slug: slugify(d.slug || d.nom),
    annee: d.annee || null,
    images: d.images.filter(Boolean),
  };
  const q = id
    ? sb.from("realisations").update(row).eq("id", id)
    : sb.from("realisations").insert(row);
  const { error } = await q;
  if (error) {
    console.error("[saveRealisation]", error.message);
    const msg = error.message.includes("duplicate")
      ? "Ce slug existe déjà."
      : /fetch failed|network|timeout/i.test(error.message)
        ? "Connexion à la base de données impossible. Vérifiez la connexion internet / Supabase."
        : "Erreur lors de l'enregistrement.";
    return { ok: false, error: msg };
  }
  if (id) await cleanupOrphanImages(sb, "realisations", id, row.images);
  revalidatePublic();
  return { ok: true };
}

export async function deleteRealisation(id: string) {
  const authErr = await ensureAdmin();
  if (authErr) return authErr;
  const sb = createServiceClient()!;
  const { data: r } = await sb.from("realisations").select("images").eq("id", id).single();
  await sb.from("realisations").delete().eq("id", id);
  const paths = (r?.images || []).map((u: string) => u.split("/images/")[1]).filter(Boolean);
  if (paths.length) await sb.storage.from("images").remove(paths);
  revalidatePublic();
  return { ok: true };
}

export async function listMaisonSlugs() {
  const authErr = await ensureAdmin();
  if (authErr) return [];
  const sb = createServiceClient()!;
  const { data } = await sb.from("maisons").select("id,slug");
  return data || [];
}

// ---------- Paramètres ----------
export async function saveParametres(raw: Record<string, string>) {
  const authErr = await ensureAdmin();
  if (authErr) return authErr;
  const sb = createServiceClient()!;
  for (const [cle, valeur] of Object.entries(raw)) {
    await sb.from("parametres").upsert({ cle, valeur });
  }
  revalidatePublic();
  return { ok: true };
}

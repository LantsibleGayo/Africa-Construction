import { createSessionClient } from "@/lib/supabase/session";
import { createServiceClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

const MAX_BYTES = 5 * 1024 * 1024;
const KINDS = new Set(["maisons", "realisations"]);
const FOLDER_RE = /^[a-z0-9-]{1,80}$/;

const MAGIC: { ext: string; type: string; check: (b: Uint8Array) => boolean }[] = [
  {
    ext: "jpg",
    type: "image/jpeg",
    check: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff,
  },
  {
    ext: "png",
    type: "image/png",
    check: (b) =>
      b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47,
  },
  {
    ext: "webp",
    type: "image/webp",
    check: (b) =>
      b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 &&
      b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50,
  },
];

async function requireAdmin() {
  try {
    const sb = await createSessionClient();
    const {
      data: { user },
    } = await sb.auth.getUser();
    if (
      !user?.email ||
      user.email.toLowerCase() !== process.env.ADMIN_EMAIL?.toLowerCase()
    )
      return null;
    return user;
  } catch {
    return null;
  }
}

export async function POST(req: Request) {
  const user = await requireAdmin();
  if (!user) {
    return Response.json({ ok: false, error: "Non autorisé." }, { status: 401 });
  }

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return Response.json({ ok: false, error: "Requête invalide." }, { status: 400 });
  }

  const file = form.get("file");
  const kind = String(form.get("kind") || "");
  const folder = String(form.get("folder") || "");

  if (!(file instanceof File) || file.size === 0) {
    return Response.json({ ok: false, error: "Fichier manquant." }, { status: 400 });
  }
  if (!KINDS.has(kind) || !FOLDER_RE.test(folder)) {
    return Response.json({ ok: false, error: "Destination invalide." }, { status: 400 });
  }
  if (file.size > MAX_BYTES) {
    return Response.json({ ok: false, error: "Fichier trop volumineux (5 Mo max)." }, { status: 400 });
  }

  // Vérification du type réel via les octets d'en-tête (jamais l'extension)
  const head = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const match = MAGIC.find((m) => m.check(head));
  if (!match) {
    return Response.json(
      { ok: false, error: "Format non supporté (JPEG, PNG ou WebP uniquement)." },
      { status: 400 }
    );
  }

  const sb = createServiceClient();
  if (!sb) {
    return Response.json({ ok: false, error: "Serveur non configuré." }, { status: 500 });
  }

  const path = `${kind}/${folder}/${crypto.randomUUID()}.${match.ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());
  const { error } = await sb.storage
    .from("images")
    .upload(path, buffer, { contentType: match.type });
  if (error) {
    console.error("[upload]", error.message);
    return Response.json({ ok: false, error: "Échec de l'envoi." }, { status: 500 });
  }

  const url = sb.storage.from("images").getPublicUrl(path).data.publicUrl;
  return Response.json({ ok: true, url });
}

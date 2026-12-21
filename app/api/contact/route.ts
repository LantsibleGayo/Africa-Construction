import { Resend } from "resend";
import { contactSchema } from "@/lib/contactSchema";

const resend = process.env.RESEND_API_KEY
  ? new Resend(process.env.RESEND_API_KEY)
  : null;

const hits = new Map<string, number[]>();
const WINDOW_MS = 60 * 60 * 1000; // 1 heure
const MAX_PER_WINDOW = 3;
const MIN_FILL_MS = 3000;

function rateLimit(ip: string): boolean {
  const now = Date.now();
  const arr = (hits.get(ip) || []).filter((t) => now - t < WINDOW_MS);
  if (arr.length >= MAX_PER_WINDOW) {
    hits.set(ip, arr);
    return false;
  }
  arr.push(now);
  hits.set(ip, arr);
  return true;
}

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
   .replace(/"/g, "&quot;").replace(/'/g, "&#39;");

async function verifyTurnstile(token: string | undefined, ip: string) {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return true; // non configuré → désactivé
  if (!token) return false;
  try {
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ secret, response: token, remoteip: ip }),
    });
    const data = await res.json();
    return data.success === true;
  } catch {
    return false;
  }
}

export async function POST(req: Request) {
  try {
    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    if (!rateLimit(ip)) {
      return Response.json(
        { ok: false, error: "Trop d’envois, réessayez plus tard." },
        { status: 429 }
      );
    }

    const body = await req.json();
    const parsed = contactSchema.safeParse(body);
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      return Response.json(
        { ok: false, error: issue.message, field: issue.path[0] },
        { status: 400 }
      );
    }
    const d = parsed.data;

    // Honeypot + délai minimum : bot → faux succès
    if (d.website) return Response.json({ ok: true });
    if (d.startedAt && Date.now() - d.startedAt < MIN_FILL_MS) {
      return Response.json({ ok: true });
    }

    if (!(await verifyTurnstile(d.cfToken, ip))) {
      return Response.json(
        { ok: false, error: "Vérification anti-robot échouée, réessayez." },
        { status: 400 }
      );
    }

    const to = process.env.CONTACT_TO;
    if (!to) {
      console.error("[contact] CONTACT_TO non configuré");
      return Response.json({ ok: true });
    }

    const html = `
      <h2>Nouveau message - Africa Construction</h2>
      <p><strong>Nom :</strong> ${esc(d.name)}</p>
      <p><strong>Téléphone :</strong> ${esc(d.phone)}</p>
      <p><strong>E-mail :</strong> ${esc(d.email)}</p>
      <p><strong>Message :</strong></p>
      <p>${esc(d.message).replace(/\n/g, "<br>")}</p>
    `;

    if (resend) {
      await resend.emails.send({
        from: process.env.RESEND_FROM || "Africa Construction <onboarding@resend.dev>",
        to,
        replyTo: d.email,
        subject: `Nouveau message - ${d.name}`,
        html,
      });
    } else {
      console.error("[contact] RESEND_API_KEY absente - email non envoyé");
    }

    return Response.json({ ok: true });
  } catch {
    return Response.json(
      { ok: false, error: "Une erreur est survenue, réessayez." },
      { status: 500 }
    );
  }
}

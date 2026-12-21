"use client";

import { useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { contactSchema } from "../lib/contactSchema";

type Status = "idle" | "sending" | "sent" | "success" | "error";

const initial = {
  name: "",
  phone: "",
  email: "",
  message: "",
  website: "",
};

export default function ContactForm() {
  const params = useSearchParams();
  const prefill = params.get("projet") || "";

  const [form, setForm] = useState({
    ...initial,
    message: prefill
      ? `Bonjour, je suis intéressé par la maison ${prefill}. `
      : "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<Status>("idle");
  const [banner, setBanner] = useState("");
  const taRef = useRef<HTMLTextAreaElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const startedAt = useRef(Date.now());
  const inView = useInView(formRef, { amount: 0.25, once: false });
  const rm = useReducedMotion();
  const anim = rm ? "show" : inView ? "show" : "hidden";
  const ini = rm ? false : "hidden";

  const fieldAnim = (delay: number) => ({
    variants: {
      hidden: { opacity: 0, x: -26, clipPath: "inset(0 100% 0 0)" },
      show: {
        opacity: 1,
        x: 0,
        clipPath: "inset(0 0% 0 0)",
        transition: { duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] as const },
      },
    },
    initial: ini,
    animate: anim,
  });

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    if (errors[k]) setErrors((er) => ({ ...er, [k]: "" }));
  };

  const autoGrow = () => {
    const el = taRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  };

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const parsed = contactSchema.safeParse(form);
    if (!parsed.success) {
      const errs: Record<string, string> = {};
      parsed.error.issues.forEach((i) => {
        const k = String(i.path[0]);
        if (!errs[k]) errs[k] = i.message;
      });
      setErrors(errs);
      setBanner("Veuillez corriger les champs signalés.");
      return;
    }
    setErrors({});
    setStatus("sending");
    setBanner("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, startedAt: startedAt.current }),
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        setStatus("sent");
        setTimeout(() => setStatus("success"), 1600);
      } else {
        setStatus("error");
        setBanner(data.error || "Une erreur est survenue, réessayez.");
      }
    } catch {
      setStatus("error");
      setBanner("Connexion impossible, réessayez.");
    }
  };

  const reset = () => {
    setForm(initial);
    setErrors({});
    setBanner("");
    setStatus("idle");
  };

  const waText = [
    `Nom : ${form.name.trim() || "-"}`,
    `Téléphone : +228 ${form.phone.trim() || "-"}`,
    `E-mail : ${form.email.trim() || "-"}`,
    "",
    form.message.trim() || "(aucun message)",
  ].join("\n");
  const waHref = `https://wa.me/22892664216?text=${encodeURIComponent(waText)}`;

  if (status === "success") {
    return (
      <motion.div
        className="cform-success"
        initial={{ opacity: 0, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 22 }}
        role="status"
      >
        <svg className="cok" viewBox="0 0 52 52" aria-hidden="true">
          <circle cx="26" cy="26" r="24" fill="none" stroke="#f7801e" strokeWidth="3" />
          <path
            className="cok-check"
            fill="none"
            stroke="#f7801e"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M15 27l7 7 15-16"
          />
        </svg>
        <h3>Merci, nous vous répondons très vite</h3>
        <p>Votre message est bien reçu. Nous revenons vers vous sous 24 h.</p>
        <button type="button" className="btn ghost" onClick={reset}>
          Envoyer un autre message
        </button>
      </motion.div>
    );
  }

  return (
    <form ref={formRef} className="cform" onSubmit={onSubmit} noValidate>
      {banner && (
        <p className="cform-error" role="alert" aria-live="assertive">
          {banner}
        </p>
      )}

      <motion.div {...fieldAnim(0.15)} className={`cfield ${errors.name ? "invalid" : ""}`}>
        <label htmlFor="cf-name">Nom complet</label>
        <input
          id="cf-name"
          className="cinput"
          type="text"
          placeholder="Ex. Kossi Mensah"
          value={form.name}
          onChange={set("name")}
          aria-invalid={!!errors.name}
          aria-describedby={errors.name ? "cf-name-err" : undefined}
        />
        {errors.name && <p className="cerr" id="cf-name-err">{errors.name}</p>}
      </motion.div>

      <div className="crow">
        <motion.div {...fieldAnim(0.23)} className={`cfield ${errors.phone ? "invalid" : ""}`}>
          <label htmlFor="cf-phone">Téléphone</label>
          <div className="phone-wrap">
            <span className="prefix">+228</span>
            <input
              id="cf-phone"
              className="cinput"
              type="tel"
              placeholder="90 00 00 00"
              value={form.phone}
              onChange={set("phone")}
              aria-invalid={!!errors.phone}
              aria-describedby={errors.phone ? "cf-phone-err" : undefined}
            />
          </div>
          {errors.phone && <p className="cerr" id="cf-phone-err">{errors.phone}</p>}
        </motion.div>

        <motion.div {...fieldAnim(0.31)} className={`cfield ${errors.email ? "invalid" : ""}`}>
          <label htmlFor="cf-email">E-mail</label>
          <input
            id="cf-email"
            className="cinput"
            type="email"
            placeholder="vous@exemple.com"
            value={form.email}
            onChange={set("email")}
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? "cf-email-err" : undefined}
          />
          {errors.email && <p className="cerr" id="cf-email-err">{errors.email}</p>}
        </motion.div>
      </div>

      <motion.div {...fieldAnim(0.39)} className={`cfield ${errors.message ? "invalid" : ""}`}>
        <label htmlFor="cf-message">Message</label>
        <textarea
          id="cf-message"
          ref={taRef}
          className="ctextarea"
          rows={5}
          placeholder="Décrivez votre projet : superficie souhaitée, budget, quartier, délais…"
          value={form.message}
          onChange={(e) => {
            set("message")(e);
            autoGrow();
          }}
          aria-invalid={!!errors.message}
          aria-describedby={errors.message ? "cf-message-err" : undefined}
        />
        {errors.message && <p className="cerr" id="cf-message-err">{errors.message}</p>}
      </motion.div>

      {/* Honeypot anti-spam - invisible pour les humains */}
      <input
        type="text"
        name="website"
        value={form.website}
        onChange={set("website")}
        tabIndex={-1}
        autoComplete="off"
        className="hp"
        aria-hidden="true"
      />

      <motion.button
        type="submit"
        className="cform-submit"
        disabled={status === "sending" || status === "sent"}
        aria-busy={status === "sending"}
        initial={ini ? { scaleX: 0 } : false}
        animate={anim === "show" ? { scaleX: 1 } : {}}
        whileHover={
          rm || status === "sending" || status === "sent"
            ? undefined
            : { y: -2, backgroundColor: "#ff8f3d", boxShadow: "0 12px 30px rgba(247,128,30,.42)" }
        }
        whileTap={rm || status !== "idle" && status !== "error" ? undefined : { scale: 0.98 }}
        style={{ transformOrigin: "center" }}
        transition={{ duration: 0.7, delay: 0.62, ease: [0.22, 1, 0.36, 1] }}
      >
        {status === "sending" ? (
          <>
            <span className="spinner" aria-hidden="true" />
            <span>Envoi en cours…</span>
          </>
        ) : status === "sent" ? (
          <>
            <svg className="cico" viewBox="0 0 24 24" fill="none" stroke="currentColor"
              strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M20 6 9 17l-5-5" />
            </svg>
            <span>Message envoyé</span>
          </>
        ) : (
          <>
            <span>Envoyer le message</span>
            <svg className="cico plane" viewBox="0 0 24 24" fill="none" stroke="currentColor"
              strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M22 2 11 13" />
              <path d="M22 2 15 22l-4-9-9-4Z" />
            </svg>
          </>
        )}
      </motion.button>

      <motion.a
        className="cform-wa"
        href={waHref}
        target="_blank"
        rel="noopener noreferrer"
        initial={ini ? { opacity: 0, y: 14 } : false}
        animate={anim === "show" ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.6, delay: 0.8 }}
      >
        <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
          <path d="M17.5 14.4c-.3-.2-1.8-.9-2-1-.3-.1-.5-.2-.7.2-.2.3-.8 1-1 1.2-.2.2-.4.2-.7.1-.3-.2-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6l.5-.5c.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5l-1-2.3c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.2.2 2.1 3.2 5.1 4.5.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.8-.7 2-1.4.3-.7.3-1.3.2-1.4-.1-.1-.3-.2-.6-.4ZM12 21.8a9.8 9.8 0 0 1-5-1.4l-.4-.2-3.7 1 1-3.6-.2-.4a9.8 9.8 0 1 1 8.3 4.6Zm8.4-18.2A11.8 11.8 0 0 0 12 .2C5.5.2.3 5.4.3 11.8c0 2.1.5 4.1 1.6 5.9L.2 24l6.4-1.7a11.6 11.6 0 0 0 5.4 1.4h.1c6.5 0 11.8-5.3 11.8-11.8 0-3.2-1.2-6.2-3.4-8.5Z"/>
        </svg>
        <span>Envoyer via WhatsApp</span>
      </motion.a>

      <motion.p
        className="cform-note"
        initial={ini ? { opacity: 0, y: 14 } : false}
        animate={anim === "show" ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.6, delay: 0.85 }}
      >
        Réponse sous 24 h ·{" "}
        <a
          href="https://wa.me/22892664216?text=Bonjour%2C%20je%20souhaite%20prendre%20contact%20avec%20Africa%20Construction%20concernant%20un%20projet%20immobilier.%20Merci%20de%20bien%20vouloir%20me%20recontacter."
          target="_blank"
          rel="noopener noreferrer"
        >
          Ou écrivez-nous sur WhatsApp
        </a>
      </motion.p>
    </form>
  );
}

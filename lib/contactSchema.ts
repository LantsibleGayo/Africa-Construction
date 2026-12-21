import { z } from "zod";

// Champ sur une seule ligne : suppression des sauts de ligne (anti injection d'en-têtes)
const oneLine = (min: number, max: number, minMsg: string, maxMsg = "Champ trop long") =>
  z
    .string()
    .transform((s) => s.replace(/[\r\n]+/g, " ").trim())
    .pipe(z.string().min(min, minMsg).max(max, maxMsg));

export const contactSchema = z
  .object({
    name: oneLine(2, 100, "Entrez votre nom complet", "Nom trop long"),
    phone: oneLine(8, 20, "Entrez un numéro de téléphone valide", "Numéro trop long"),
    email: z
      .string()
      .transform((s) => s.replace(/[\r\n]+/g, " ").trim())
      .pipe(z.string().email("Entrez une adresse e-mail valide").max(254, "E-mail trop long")),
    message: z
      .string()
      .trim()
      .min(10, "Écrivez un message d’au moins 10 caractères")
      .max(2000, "Message trop long"),
    website: z.string().max(200).optional(), // honeypot : toute valeur non vide = bot
    // Anti-spam : timestamp de montage du formulaire + jeton Turnstile éventuel
    startedAt: z.number().int().positive().optional(),
    cfToken: z.string().max(2048).optional(),
  })
  .strict();

export type ContactInput = z.infer<typeof contactSchema>;

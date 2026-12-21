"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import {
  motion,
  useInView,
  useScroll,
  useTransform,
  useSpring,
  useReducedMotion,
} from "framer-motion";
import ContactForm from "./ContactForm";

const ITEMS = [
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.5 2.1L8 10a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.9.6 2.9.7a2 2 0 0 1 1.7 2Z"/></svg>
    ),
    text: "+228 92 66 42 16",
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M21 11.5a8.4 8.4 0 0 1-9 8.4 8.6 8.6 0 0 1-3.8-.9L3 21l1.9-5.2a8.4 8.4 0 1 1 16.1-4.3Z"/></svg>
    ),
    text: "WhatsApp - réponse rapide",
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/></svg>
    ),
    text: "contact@africaconstruction.com",
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
    ),
    text: "Agoè-Nyivé, Lomé, Togo",
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>
    ),
    text: "Lun – Sam : 8h – 18h",
  },
];

const wordIn = {
  hidden: { x: -34, opacity: 0, filter: "blur(6px)" },
  show: {
    x: 0, opacity: 1, filter: "blur(0px)",
    transition: { type: "spring" as const, stiffness: 240, damping: 24 },
  },
};

export default function ContactSection() {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { amount: 0.3, once: false });
  const rm = useReducedMotion();
  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const f = () => setIsMobile(window.innerWidth < 640);
    f();
    window.addEventListener("resize", f);
    return () => window.removeEventListener("resize", f);
  }, []);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const sp = useSpring(scrollYProgress, { stiffness: 110, damping: 26 });
  const m = isMobile ? 0.5 : 1;
  const noRx = isMobile || rm;

  // sortie colonne gauche
  const colX = useTransform(sp, [0, 1], [0, -130 * m]);
  const colO = useTransform(sp, [0, 0.7], [1, 0]);
  const colF = useTransform(sp, [0, 0.75], ["blur(0px)", "blur(8px)"]);
  // sortie carte
  const cardRX = useTransform(sp, [0, 0.8], [0, noRx ? 0 : 40]);
  const cardO = useTransform(sp, [0, 0.75], [1, 0]);
  const btnY = useTransform(sp, [0, 0.6], [0, 40 * m]);
  const btnO = useTransform(sp, [0, 0.6], [1, 0]);

  const anim = rm ? "show" : inView ? "show" : "hidden";
  const ini = rm ? false : "hidden";

  const title = "Parlons de votre projet";
  const words = title.split(" ");

  return (
    <section id="contact" className="block contact" ref={ref}>
      <div className="contact-wrap">
        <motion.div
          className="cinfo"
          style={rm ? {} : { x: colX, opacity: colO, filter: colF }}
        >
          <h2 className="ci-title">
            {words.map((w, i) => (
              <span className="w-mask" key={i}>
                <motion.span
                  className="w-in ci-word"
                  variants={rm ? {} : wordIn}
                  initial={ini}
                  animate={anim}
                  transition={{ delay: i * 0.09 }}
                >
                  {w}
                  {i < words.length - 1 ? "\u00A0" : ""}
                </motion.span>
              </span>
            ))}
            <motion.span
              className="ci-underline"
              aria-hidden="true"
              initial={ini ? { scaleX: 0 } : false}
              animate={inView || rm ? { scaleX: 1 } : {}}
              style={{ transformOrigin: "left" }}
              transition={{ delay: 0.75, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            />
          </h2>
          <motion.p
            className="lead ci-lead"
            initial={ini ? { clipPath: "inset(100% 0 0 0)" } : false}
            animate={inView || rm ? { clipPath: "inset(0 0 0 0)" } : {}}
            transition={{ duration: 0.9, delay: 0.55, ease: [0.22, 1, 0.36, 1] }}
          >
            Maison à acheter, construction ou rénovation : décrivez-nous votre
            besoin, nous vous répondons sous 24 h avec une proposition claire.
          </motion.p>
          <ul className="contact-list">
            {ITEMS.map((it, i) => (
              <motion.li
                key={i}
                initial={ini ? { x: -40 * m, opacity: 0 } : false}
                animate={anim === "show" ? { x: 0, opacity: 1 } : {}}
                transition={{ delay: 0.9 + i * 0.1, type: "spring", stiffness: 240, damping: 24 }}
              >
                <motion.span
                  className="ci-icon"
                  initial={ini ? { rotate: 90, scale: 0 } : false}
                  animate={anim === "show" ? { rotate: 0, scale: 1 } : {}}
                  transition={{ delay: 0.9 + i * 0.1, type: "spring", stiffness: 320, damping: 16 }}
                >
                  {it.icon}
                </motion.span>
                <span>{it.text}</span>
              </motion.li>
            ))}
          </ul>
        </motion.div>

        <motion.div
          className="form-card-wrap"
          style={rm ? {} : { perspective: 1200, rotateX: cardRX, opacity: cardO }}
        >
          <motion.div
            className="form-card"
            initial={ini ? { rotateX: noRx ? 0 : -70, opacity: 0 } : false}
            animate={inView || rm ? { rotateX: 0, opacity: 1 } : {}}
            style={{ transformOrigin: "top center" }}
            transition={{ duration: 0.9, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
          >
            <motion.div
              className="fc-glow"
              aria-hidden="true"
              initial={ini ? { opacity: 0 } : false}
              animate={inView || rm ? { opacity: 1 } : {}}
              transition={{ delay: 1.5, duration: 0.8 }}
            />
            <Suspense fallback={null}>
              <ContactForm />
            </Suspense>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

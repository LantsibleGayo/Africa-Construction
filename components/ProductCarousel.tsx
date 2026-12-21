"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion, AnimatePresence, useReducedMotion, useInView, useScroll, useTransform, useSpring } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { House } from "../lib/houses";
import { useImageExists } from "../hooks/useImageExists";

const SPRING = { type: "spring" as const, stiffness: 260, damping: 30, mass: 0.9 };

const wordVar = {
  hidden: { y: "110%" },
  show: {
    y: "0%",
    transition: { type: "spring" as const, stiffness: 320, damping: 26 },
  },
};
const kickerVar = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: 0.5 } },
};
const leadVar = {
  hidden: { opacity: 0, y: 24, filter: "blur(8px)" },
  show: {
    opacity: 1, y: 0, filter: "blur(0px)",
    transition: { duration: 0.8, delay: 0.35, ease: [0.22, 1, 0.36, 1] as const },
  },
};
const GAP_DESKTOP = 290;
const GAP_MOBILE = 200;

export interface CarouselItem {
  id: number | string;
  name: string;
  slug: string;
  gradient: string;
  image?: string;
  badge?: string;
  line2?: string;
  ctaLabel?: string;
  detailHref?: string;
  payload?: unknown;
}

interface ProductCarouselProps {
  items: CarouselItem[];
  variant?: "house" | "project";
  kicker?: string;
  title?: string;
  lead?: string;
  id?: string;
}

function relOffset(i: number, sel: number, n: number) {
  let d = (((i - sel) % n) + n) % n;
  if (d > n / 2) d -= n;
  return d;
}

function CardImage({
  src,
  alt,
  gradient,
  priority = false,
}: {
  src?: string;
  alt: string;
  gradient: string;
  priority?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const remote = !!src && /^https?:\/\//.test(src);
  const localExists = useImageExists(remote ? undefined : src);
  const exists = remote || localExists;
  return (
    <div className="cf-photo" style={{ background: gradient }}>
      {src && exists && !failed && (
        <Image
          src={src}
          alt={alt}
          fill
          sizes="(max-width: 760px) 72vw, 340px"
          style={{ objectFit: "cover" }}
          priority={priority}
          onError={() => setFailed(true)}
        />
      )}
      <div className="cf-shade" />
    </div>
  );
}

function ShotThumb({
  src,
  alt,
  gradient,
}: {
  src: string;
  alt: string;
  gradient: string;
}) {
  const remote = /^https?:\/\//.test(src);
  const localExists = useImageExists(remote ? undefined : src);
  const exists = remote || localExists;
  const [err, setErr] = useState(false);
  return (
    <div className="cf-shot">
      {exists && !err ? (
        <Image
          src={src}
          alt={alt}
          fill
          sizes="160px"
          style={{ objectFit: "cover" }}
          onError={() => setErr(true)}
        />
      ) : (
        <div style={{ position: "absolute", inset: 0, background: gradient }} />
      )}
    </div>
  );
}

export default function ProductCarousel({
  items,
  variant = "house",
  kicker = "Catalogue",
  title = "Nos maisons à vendre",
  lead = "Découvrez nos biens immobiliers à Lomé. Sélectionnez une maison pour voir toutes ses photos et informations.",
  id,
}: ProductCarouselProps) {
  const router = useRouter();
  const n = items.length;
  const [sel, setSel] = useState(0);
  const [open, setOpen] = useState<House | null>(null);
  const [isMobile, setIsMobile] = useState(false);
  const touchX = useRef<number | null>(null);
  const lastWheel = useRef(0);
  const dragged = useRef(false);
  const reduce = useReducedMotion();
  const focused = useRef(false);
  const sectionRef = useRef<HTMLElement>(null);
  const inView = useInView(sectionRef, { amount: 0.3, once: false });
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const sp = useSpring(scrollYProgress, { stiffness: 110, damping: 26 });
  const m = isMobile ? 0.5 : 1;
  const headY = useTransform(sp, [0, 1], [0, -70 * m]);
  const headO = useTransform(sp, [0, 0.7], [1, 0]);
  const headF = useTransform(sp, [0, 0.75], ["blur(0px)", "blur(8px)"]);
  const stageS = useTransform(sp, [0, 1], [1, 0.88]);
  const stageO = useTransform(sp, [0, 0.8], [1, 0.25]);
  const statY = useTransform(sp, [0, 0.6], [0, 46 * m]);
  const statO = useTransform(sp, [0, 0.6], [1, 0]);
  const anim = reduce ? "show" : inView ? "show" : "hidden";
  const ini = reduce ? false : "hidden";

  const index = ((sel % n) + n) % n;
  const gap = isMobile ? GAP_MOBILE : GAP_DESKTOP;
  const visible = isMobile ? 1 : 2;
  const transition = reduce ? { duration: 0 } : SPRING;

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 760px)");
    const apply = () => setIsMobile(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  // Deep-link: /?focus=<slug>#section → sélectionne la carte correspondante
  useEffect(() => {
    if (focused.current) return;
    focused.current = true;
    const focus = new URLSearchParams(window.location.search).get("focus");
    if (!focus) return;
    const i = items.findIndex((it) => it.slug === focus);
    if (i >= 0) setSel(i);
  }, [items]);

  const next = useCallback(() => setSel((s) => s + 1), []);
  const prev = useCallback(() => setSel((s) => s - 1), []);
  const goTo = useCallback((i: number) => setSel(i), []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === "ArrowDown" || e.key === "PageDown") next();
      if (e.key === "ArrowLeft" || e.key === "ArrowUp" || e.key === "PageUp") prev();
      if (e.key === "Escape") setOpen(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, prev]);

  const onWheel = (e: React.WheelEvent) => {
    const now = Date.now();
    if (now - lastWheel.current < 350) return;
    const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (Math.abs(d) < 24) return;
    lastWheel.current = now;
    if (d > 0) next();
    else prev();
  };

  const onTouchStart = (e: React.TouchEvent) => {
    touchX.current = e.touches[0].clientX;
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchX.current == null) return;
    const dx = e.changedTouches[0].clientX - touchX.current;
    touchX.current = null;
    if (Math.abs(dx) < 50) return;
    if (dx < 0) next();
    else prev();
  };

  const onDragEnd = (_: unknown, info: { offset: { x: number } }) => {
    dragged.current = true;
    setTimeout(() => (dragged.current = false), 80);
    if (info.offset.x < -70) next();
    else if (info.offset.x > 70) prev();
  };

  const handleCenterClick = (item: CarouselItem) => {
    if (item.detailHref) {
      router.push(item.detailHref);
    } else if (variant === "house") {
      setOpen((item.payload as House) ?? null);
    }
  };

  return (
    <section
      ref={sectionRef}
      className={`cf-section ${inView && !reduce ? "cf-in" : ""}`}
      id={id}
    >
      <motion.div
        className="cf-head"
        style={reduce ? {} : { y: headY, opacity: headO, filter: headF }}
      >
        <motion.p
          className="kicker cf-kicker"
          variants={kickerVar}
          initial={ini}
          animate={anim}
        >
          {kicker}
        </motion.p>
        <h2 className="cf-title">
          {title.split(" ").map((w, i) => (
            <span className="w-mask" key={i}>
              <motion.span className="w-in" variants={reduce ? {} : wordVar} initial={ini} animate={anim}>
                {w}
                {i < title.split(" ").length - 1 ? "\u00A0" : ""}
              </motion.span>
            </span>
          ))}
        </h2>
        <motion.p className="lead" variants={leadVar} initial={ini} animate={anim}>
          {lead}
        </motion.p>
      </motion.div>

      <motion.div style={reduce ? {} : { scale: stageS, opacity: stageO }}>
      <motion.div
        className="cf-stage"
        drag="x"
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.18}
        onDragEnd={onDragEnd}
        onWheel={onWheel}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        {items.map((item, i) => {
          const d = relOffset(i, sel, n);
          const hidden = Math.abs(d) > visible;
          const scale = d === 0 ? 1 : Math.abs(d) === 1 ? 0.8 : 0.62;
          const opacity = d === 0 ? 1 : Math.abs(d) === 1 ? 0.7 : 0.3;
          return (
            <div
              key={item.id}
              className="cf-slot"
              style={{ zIndex: 50 - Math.abs(d) * 10 + (d > 0 ? 4 : -4) }}
            >
              <motion.div
                className="cf-enter"
                initial={
                  reduce
                    ? false
                    : {
                        x: -d * gap * 0.55,
                        scale: d === 0 ? 0.6 : 0.7,
                        opacity: 0,
                        rotateX: isMobile ? 0 : d === 0 ? 25 : 14,
                        filter: "blur(6px)",
                      }
                }
                animate={
                  inView || reduce
                    ? { x: 0, scale: 1, opacity: 1, rotateX: 0, filter: "blur(0px)" }
                    : {}
                }
                transition={{
                  type: "spring",
                  stiffness: 200,
                  damping: 24,
                  delay: Math.min(Math.abs(d), 2) * 0.1 + 0.15,
                }}
              >
              <motion.div
                className={`cf-card ${d === 0 ? "is-center" : ""}`}
                initial={false}
                animate={{
                  x: d * gap,
                  scale,
                  opacity,
                  rotateY: d * 10,
                  filter: d === 0 ? "blur(0px)" : "blur(2.5px)",
                }}
                transition={transition}
                onClick={() => {
                  if (dragged.current) return;
                  if (d === 0) handleCenterClick(item);
                  else goTo(i);
                }}
                role="button"
                tabIndex={hidden ? -1 : 0}
                aria-hidden={hidden}
                aria-label={
                  d === 0
                    ? variant === "project"
                      ? `Voir la réalisation : ${item.name}`
                      : `Détails : ${item.name}`
                    : `Sélectionner ${item.name}`
                }
                onKeyDown={(e) => {
                  if (e.key === "Enter" && d === 0) handleCenterClick(item);
                }}
              >
                <CardImage
                  src={item.image}
                  alt={item.name}
                  gradient={item.gradient}
                  priority={d === 0 && i === index}
                />
                <div className="cf-meta">
                  {item.badge && <span className="cf-badge">{item.badge}</span>}
                  <h3>{item.name}</h3>
                  {item.line2 && (
                    <span className={variant === "house" ? "cf-price" : "cf-line2"}>
                      {item.line2}
                    </span>
                  )}
                  {variant === "house" && d === 0 && item.ctaLabel && (
                    <button
                      className="cf-detail-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        setOpen((item.payload as House) ?? null);
                      }}
                    >
                      {item.ctaLabel}
                    </button>
                  )}
                </div>
              </motion.div>
              </motion.div>
            </div>
          );
        })}

        <motion.button
          className={`cf-arrow left ${inView && !reduce ? "pulse" : ""}`}
          onClick={prev}
          aria-label="Élément précédent"
          initial={reduce ? false : { scale: 0 }}
          animate={inView || reduce ? { scale: 1 } : {}}
          transition={{ type: "spring", stiffness: 300, damping: 18, delay: 0.4 }}
        >
          ‹
        </motion.button>
        <motion.button
          className={`cf-arrow right ${inView && !reduce ? "pulse" : ""}`}
          onClick={next}
          aria-label="Élément suivant"
          initial={reduce ? false : { scale: 0 }}
          animate={inView || reduce ? { scale: 1 } : {}}
          transition={{ type: "spring", stiffness: 300, damping: 18, delay: 0.5 }}
        >
          ›
        </motion.button>

      </motion.div>
      </motion.div>

      <motion.div
        className="cf-statusbar"
        style={reduce ? {} : { y: statY, opacity: statO }}
      >
        <motion.span
          className="cf-counter"
          aria-live="polite"
          initial={ini}
          animate={anim}
          transition={{ delay: 0.55, type: "spring", stiffness: 260, damping: 22 }}
        >
          {index + 1} / {n}
        </motion.span>
        <div className="cf-dots">
          {items.map((item, i) => (
            <motion.button
              key={item.id}
              className={`cf-dot ${i === index ? "on" : ""}`}
              onClick={() => goTo(i)}
              aria-label={`Aller à ${item.name}`}
              initial={ini ? { y: 12, opacity: 0 } : false}
              animate={anim === "show" ? { y: 0, opacity: 1 } : {}}
              transition={{ delay: 0.6 + i * 0.05, type: "spring", stiffness: 300, damping: 22 }}
            />
          ))}
        </div>
      </motion.div>

      <AnimatePresence>
        {variant === "house" && open && (
          <motion.div
            className="cf-modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(null)}
          >
            <motion.div
              className="cf-modal-card"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ type: "spring", stiffness: 300, damping: 28 }}
              onClick={(e) => e.stopPropagation()}
            >
              <button className="cf-modal-close" onClick={() => setOpen(null)} aria-label="Fermer">
                ×
              </button>
              <div className="cf-modal-body">
                <div className="cf-modal-visual">
                  {(() => {
                    const dbImages = ((open as { images?: string[] }).images ?? []).filter(Boolean);
                    const main = dbImages[0] ?? `/maisons/${open.slug}/1.jpg`;
                    const thumbs = dbImages.length > 1
                      ? dbImages.slice(1, 4)
                      : [2, 3, 4].map((k) => `/maisons/${open.slug}/${k}.jpg`);
                    return (
                      <>
                        <div className="cf-main-shot">
                          <CardImage src={main} alt={open.name} gradient={open.gradient} priority />
                        </div>
                        <div className="cf-modal-shots">
                          {thumbs.map((src, k) => (
                            <ShotThumb key={src} src={src} alt={`${open.name} - photo ${k + 2}`} gradient={open.gradient} />
                          ))}
                        </div>
                      </>
                    );
                  })()}
                </div>
                <div className="cf-modal-info">
                  <span className="cf-status">{open.status}</span>
                  <h3>{open.name}</h3>
                  <p className="cf-city">{open.city}</p>
                  <p className="cf-modal-price">{open.price}</p>
                  <ul className="cf-specs">
                    <li><strong>Surface</strong>{open.surface}</li>
                    <li><strong>Pièces</strong>{open.rooms}</li>
                    <li><strong>Localisation</strong>{open.city}</li>
                  </ul>
                  <p className="cf-desc">{open.desc}</p>
                  <Link className="btn primary" href="/#contact" onClick={() => setOpen(null)}>
                    Nous contacter
                  </Link>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

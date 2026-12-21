"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { TouchEvent, PointerEvent as ReactPointerEvent } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";

interface ProjectGalleryProps {
  images: string[];
  gradient: string;
  name: string;
}

export default function ProjectGallery({ images, gradient, name }: ProjectGalleryProps) {
  const [active, setActive] = useState(0);
  const [lightbox, setLightbox] = useState(false);
  const [missing, setMissing] = useState<Record<number, boolean>>({});
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [panning, setPanning] = useState(false);
  const drag = useRef<{ x: number; y: number; px: number; py: number } | null>(null);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const thumbRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const count = images.length;
  const safeActive = Math.min(active, Math.max(0, count - 1));

  useEffect(() => {
    images.forEach((src, i) => {
      if (/^https?:\/\//.test(src)) return;
      fetch(src, { method: "HEAD" })
        .then((r) => {
          if (!r.ok) setMissing((m) => ({ ...m, [i]: true }));
        })
        .catch(() => setMissing((m) => ({ ...m, [i]: true })));
    });
  }, [images]);

  const goTo = useCallback((i: number) => {
    if (count <= 0) return;
    setActive((i + count) % count);
  }, [count]);

  const step = useCallback((dir: number) => goTo(safeActive + dir), [goTo, safeActive]);

  useEffect(() => {
    const el = thumbRefs.current[safeActive];
    if (el) el.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
  }, [safeActive]);

  useEffect(() => {
    if (!lightbox) {
      setZoom(1);
      setPan({ x: 0, y: 0 });
      return;
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightbox(false);
      if (e.key === "ArrowRight") { setZoom(1); setPan({ x: 0, y: 0 }); step(1); }
      if (e.key === "ArrowLeft") { setZoom(1); setPan({ x: 0, y: 0 }); step(-1); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightbox, step]);

  const markMissing = (i: number) => setMissing((m) => ({ ...m, [i]: true }));

  const onMainKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") { e.preventDefault(); step(1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); step(-1); }
  };

  const onTouchStart = (e: TouchEvent) => {
    const t = e.touches[0];
    touchStart.current = { x: t.clientX, y: t.clientY };
  };
  const onTouchEnd = (e: TouchEvent) => {
    if (!touchStart.current) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - touchStart.current.x;
    const dy = t.clientY - touchStart.current.y;
    touchStart.current = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
      step(dx < 0 ? 1 : -1);
    }
  };

  const toggleZoom = () => {
    setZoom((z) => (z > 1 ? 1 : 2));
    setPan({ x: 0, y: 0 });
  };

  const onPointerDown = (e: ReactPointerEvent) => {
    if (zoom <= 1) return;
    drag.current = { x: e.clientX, y: e.clientY, px: pan.x, py: pan.y };
    setPanning(true);
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: ReactPointerEvent) => {
    if (!drag.current || zoom <= 1) return;
    setPan({ x: drag.current.px + (e.clientX - drag.current.x), y: drag.current.py + (e.clientY - drag.current.y) });
  };
  const onPointerUp = () => {
    drag.current = null;
    setPanning(false);
  };

  const currentSrc = images[safeActive];

  return (
    <div className="pg">
      <div
        className="pg-main"
        tabIndex={0}
        onKeyDown={onMainKeyDown}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
        aria-label={`Galerie photos de ${name}. Utilisez les flèches gauche et droite pour naviguer.`}
      >
        <div className="pg-frame" style={{ background: gradient }}>
          {!missing[safeActive] && currentSrc && (
            <Image
              src={currentSrc}
              alt=""
              fill
              sizes="(min-width: 1024px) 10vw, 20vw"
              quality={20}
              className="pg-bg"
              aria-hidden="true"
              priority={safeActive === 0}
            />
          )}
          <div className="pg-veil" aria-hidden="true" />

          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={currentSrc || safeActive}
              className="pg-slide"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
            >
              {!missing[safeActive] && currentSrc ? (
                <Image
                  src={currentSrc}
                  alt={`${name} - photo ${safeActive + 1}`}
                  fill
                  sizes="(min-width: 1024px) 60vw, 100vw"
                  className="pg-img"
                  priority={safeActive === 0}
                  loading={safeActive === 0 ? "eager" : "lazy"}
                  onError={() => markMissing(safeActive)}
                />
              ) : (
                <div className="pg-fallback" style={{ background: gradient }} />
              )}
            </motion.div>
          </AnimatePresence>

          {count > 1 && (
            <>
              <button type="button" className="pg-nav prev" onClick={() => step(-1)} aria-label="Photo précédente">
                <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polyline points="15 18 9 12 15 6" /></svg>
              </button>
              <button type="button" className="pg-nav next" onClick={() => step(1)} aria-label="Photo suivante">
                <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polyline points="9 6 15 12 9 18" /></svg>
              </button>
              <div className="pg-counter" aria-live="polite">{safeActive + 1} / {count}</div>
            </>
          )}

          <button
            type="button"
            className="pg-fullscreen"
            onClick={() => { setZoom(1); setPan({ x: 0, y: 0 }); setLightbox(true); }}
            aria-label={`Voir ${name} en plein écran`}
          >
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><polyline points="15 3 21 3 21 9" /><polyline points="9 21 3 21 3 15" /><line x1="21" y1="3" x2="14" y2="10" /><line x1="3" y1="21" x2="10" y2="14" /></svg>
            <span>Voir en plein écran</span>
          </button>
        </div>
      </div>

      {count > 1 && (
        <div className="pg-thumbs" aria-label="Miniatures">
          {images.map((src, i) => (
            <button
              key={`${src}-${i}`}
              ref={(el) => { thumbRefs.current[i] = el; }}
              type="button"
              className={`pg-thumb ${i === safeActive ? "on" : ""}`}
              onClick={() => goTo(i)}
              aria-label={`Voir la photo ${i + 1} de ${name}`}
              aria-current={i === safeActive ? "true" : undefined}
            >
              <span className="pg-thumb-frame" style={{ background: gradient }}>
                {!missing[i] ? (
                  <>
                    <Image src={src} alt="" fill sizes="40px" quality={15} className="pg-bg" aria-hidden="true" />
                    <span className="pg-veil" aria-hidden="true" />
                    <Image
                      src={src}
                      alt={`${name} - miniature ${i + 1}`}
                      fill
                      sizes="120px"
                      className="pg-thumb-img"
                      loading="lazy"
                      onError={() => markMissing(i)}
                    />
                  </>
                ) : (
                  <span className="pg-fallback" style={{ background: gradient }} />
                )}
              </span>
            </button>
          ))}
        </div>
      )}

      <AnimatePresence>
        {lightbox && (
          <motion.div
            className="pg-lightbox"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightbox(false)}
            role="dialog"
            aria-modal="true"
            aria-label={`Photos de ${name}`}
          >
            <motion.div
              className="pg-lb-inner"
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
            >
              <button type="button" className="pg-lb-close" onClick={() => setLightbox(false)} aria-label="Fermer">
                ×
              </button>

              <div
                className={`pg-lb-stage ${zoom > 1 ? "zoomed" : ""}`}
                onDoubleClick={toggleZoom}
                onClick={(e) => { if (zoom === 1 && e.detail === 1) { /* single click handled by double click naturally */ } }}
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={onPointerUp}
                onPointerLeave={onPointerUp}
              >
                <div
                  className="pg-lb-pan"
                  style={{ transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`, cursor: zoom > 1 ? (panning ? "grabbing" : "grab") : "zoom-in" }}
                  onClick={(e) => { e.stopPropagation(); if (!drag.current) toggleZoom(); }}
                >
                  {!missing[safeActive] && currentSrc ? (
                    <Image
                      src={currentSrc}
                      alt={`${name} - photo ${safeActive + 1}`}
                      fill
                      sizes="92vw"
                      className="pg-lb-img"
                      priority
                      onError={() => markMissing(safeActive)}
                    />
                  ) : (
                    <div className="pg-fallback" style={{ background: gradient }} />
                  )}
                </div>
              </div>

              <div className="pg-lb-bar">
                <button type="button" className="pg-lb-nav" onClick={() => { setZoom(1); setPan({ x:0, y:0 }); step(-1); }} aria-label="Photo précédente">
                  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polyline points="15 18 9 12 15 6" /></svg>
                </button>
                <span className="pg-counter lb" aria-live="polite">{safeActive + 1} / {count}</span>
                <button type="button" className="pg-lb-nav" onClick={() => { setZoom(1); setPan({ x:0, y:0 }); step(1); }} aria-label="Photo suivante">
                  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polyline points="9 6 15 12 9 18" /></svg>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

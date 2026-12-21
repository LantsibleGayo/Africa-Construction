"use client";

import {
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";
import { useEffect, useRef, type CSSProperties } from "react";

/* ------------------------------------------------------------------ */
/*  Constantes                                                          */
/* ------------------------------------------------------------------ */

const BASE = 612; // ligne de sol (plan moyen / lointain)
const GROUND = 630; // sol du premier plan

type Building = {
  x: number;
  w: number;
  h: number;
  floors: number;
  delay: number;
  dur?: number;
  dim?: boolean;
  pitched?: boolean;
  school?: boolean;
  scaffold?: boolean;
  hideM?: boolean;
};

/* plan moyen - cycle court (6-8 s de montée) */
const MID: Building[] = [
  { x: 40, w: 150, h: 320, floors: 6, delay: 0.4, dur: 12, dim: true, hideM: true },
  { x: 330, w: 170, h: 185, floors: 3, delay: 4.5, dur: 12, pitched: true, hideM: true },
  { x: 580, w: 190, h: 430, floors: 9, delay: 1.8, dur: 12, scaffold: true },
  { x: 1160, w: 220, h: 165, floors: 2, delay: 6.2, dur: 12, school: true, hideM: true },
  { x: 1430, w: 165, h: 345, floors: 7, delay: 3.1, dur: 12 },
];

/* arrière-plan - très estompé, cycle très lent */
const FAR: Building[] = [
  { x: 200, w: 120, h: 210, floors: 5, delay: 2, dur: 38 },
  { x: 520, w: 100, h: 160, floors: 4, delay: 9, dur: 38 },
  { x: 760, w: 140, h: 240, floors: 6, delay: 15, dur: 38 },
  { x: 1050, w: 110, h: 180, floors: 4, delay: 22, dur: 38 },
  { x: 1330, w: 130, h: 220, floors: 5, delay: 28, dur: 38 },
];

/* ------------------------------------------------------------------ */
/*  Bâtiments                                                           */
/* ------------------------------------------------------------------ */

function Building({ b }: { b: Building }) {
  const top = BASE - b.h;
  const fh = b.h / b.floors;
  const dur = b.dur ?? 22;
  const cols = Math.max(2, Math.floor(b.w / 38));
  const frameLen = 2 * (b.w + b.h);

  const floors = [];
  for (let f = 1; f < b.floors; f++) {
    const y = top + f * fh;
    floors.push(
      <line
        key={f}
        className="cb-fl"
        x1={b.x}
        y1={y}
        x2={b.x + b.w}
        y2={y}
        style={
          {
            "--len": b.w,
            "--dl": `${b.delay + f * 0.1}s`,
            "--dur": `${dur}s`,
          } as CSSProperties
        }
      />
    );
  }

  const wins = [];
  for (let f = 0; f < b.floors; f++) {
    for (let c = 0; c < cols; c++) {
      const wx = b.x + 10 + c * ((b.w - 20) / cols);
      const wy = top + 8 + f * fh;
      const live = (f * 3 + c) % 9 === 0; // ~11 % des fenêtres s'allument
      wins.push(
        <rect
          key={`${f}-${c}`}
          className={`cb-w${live ? " cb-live" : ""}`}
          x={wx}
          y={wy}
          width="13"
          height="15"
          style={
            {
              animationDelay: `${b.delay + 1.4 + f * 0.35 + c * 0.15}s`,
              "--dur": `${dur}s`,
            } as CSSProperties
          }
        />
      );
    }
  }

  const roofDelay = `${b.delay + b.floors * 0.1}s`;
  return (
    <g
      className={`cb-bldg ${b.hideM ? "cb-m-hide" : ""}`}
      style={{ animationDelay: `${b.delay}s`, "--dur": `${dur}s` } as CSSProperties}
    >
      <g className={b.dim ? "cb-dim" : undefined}>
        <rect
          className="cb-frame"
          x={b.x}
          y={top}
          width={b.w}
          height={b.h}
          style={{ "--len": frameLen, "--dl": `${b.delay}s`, "--dur": `${dur}s` } as CSSProperties}
        />
        {floors}
        {b.pitched ? (
          <polygon
            className="cb-fl"
            points={`${b.x},${top} ${b.x + b.w / 2},${top - 48} ${b.x + b.w},${top}`}
            style={{ "--len": b.w + 200, "--dl": roofDelay, "--dur": `${dur}s` } as CSSProperties}
          />
        ) : b.school ? (
          <g
            className="cb-fl"
            style={{ "--len": b.w + 60, "--dl": roofDelay, "--dur": `${dur}s` } as CSSProperties}
          >
            <line x1={b.x} y1={top} x2={b.x + b.w} y2={top} />
            <line x1={b.x + b.w / 2} y1={top} x2={b.x + b.w / 2} y2={top - 34} />
            <polygon
              className="cb-flag"
              points={`${b.x + b.w / 2},${top - 34} ${b.x + b.w / 2 + 26},${top - 26} ${b.x + b.w / 2},${top - 18}`}
            />
          </g>
        ) : (
          <line
            className="cb-fl"
            x1={b.x}
            y1={top}
            x2={b.x + b.w}
            y2={top}
            style={{ "--len": b.w, "--dl": roofDelay, "--dur": `${dur}s` } as CSSProperties}
          />
        )}
        {wins}
        <line className="cb-post" x1={b.x} y1={top} x2={b.x} y2={BASE}
          style={{ "--len": b.h, "--dl": `${b.delay + 0.05}s`, "--dur": `${dur}s` } as CSSProperties} />
        <line className="cb-post" x1={b.x + b.w} y1={top} x2={b.x + b.w} y2={BASE}
          style={{ "--len": b.h, "--dl": `${b.delay + 0.15}s`, "--dur": `${dur}s` } as CSSProperties} />
        {b.scaffold && <Scaffold x={b.x - 14} y={top} w={52} h={b.h} delay={b.delay} dur={dur} />}
      </g>
    </g>
  );
}

function Scaffold({ x, y, w, h, delay, dur }: { x: number; y: number; w: number; h: number; delay: number; dur: number }) {
  const n = 7;
  const els = [];
  for (let i = 0; i <= n; i++) {
    const yy = y + (h / n) * i;
    els.push(
      <line
        key={`h${i}`}
        className="cb-scaf"
        x1={x}
        y1={yy}
        x2={x + w}
        y2={yy}
        style={{ "--len": w, "--dl": `${delay + i * 0.12}s`, "--dur": `${dur}s` } as CSSProperties}
      />
    );
  }
  els.push(
    <line key="v1" className="cb-scaf" x1={x} y1={y} x2={x} y2={BASE}
      style={{ "--len": BASE - y, "--dl": `${delay}s`, "--dur": `${dur}s` } as CSSProperties} />,
    <line key="v2" className="cb-scaf" x1={x + w} y1={y} x2={x + w} y2={BASE}
      style={{ "--len": BASE - y, "--dl": `${delay + 0.1}s`, "--dur": `${dur}s` } as CSSProperties} />
  );
  return <g>{els}</g>;
}

/* ------------------------------------------------------------------ */
/*  Grues                                                              */
/* ------------------------------------------------------------------ */

function TowerCrane({ x, dir, top, jib, hideM, delaySlew = 0, load }: {
  x: number; dir: 1 | -1; top: number; jib: number; hideM?: boolean;
  delaySlew?: number; load: "beam" | "pallet" | "block";
}) {
  const jx = dir === 1 ? x : x - jib;
  return (
    <g className={`cb-crane ${hideM ? "cb-m-hide" : ""}`}>
      {/* tour + treillis */}
      <line className="cb-ct" x1={x} y1={BASE} x2={x} y2={top} />
      <line className="cb-ct" x1={x - 13} y1={BASE} x2={x + 13} y2={top} opacity=".5" />
      {[0.22, 0.45, 0.68, 0.9].map((t) => (
        <line
          key={t}
          className="cb-ct"
          x1={x - 12}
          y1={BASE - (BASE - top) * t}
          x2={x + 12}
          y2={BASE - (BASE - top) * (t + 0.1)}
          opacity=".45"
        />
      ))}
      {/* groupe pivotant : flèche + contre-flèche + mât + chariot + crochet */}
      <g
        className="cb-slew"
        style={{ transformOrigin: `${x}px ${top}px`, animationDelay: `${delaySlew}s` } as CSSProperties}
      >
        <line className="cb-ct" x1={x - dir * 85} y1={top} x2={jx + jib} y2={top} />
        <line className="cb-ct" x1={x - dir * 60} y1={top - 42} x2={x + dir * 55} y2={top - 42} opacity=".7" />
        <line className="cb-ct" x1={x} y1={top} x2={x} y2={top - 42} />
        {/* contrepoids */}
        <rect className="cb-cw" x={dir === 1 ? x - 92 : x + 10} y={top - 8} width="17" height="24" />
        {/* chariot */}
        <g className="cb-trolley" style={{ "--tx": `${dir * 195}px` } as CSSProperties}>
          {(() => {
            const tc = dir === 1 ? jx + 30 : jx + jib - 30;
            return (
              <>
                <rect x={tc - 9} y={top - 6} width="18" height="11" className="cb-ct-fill" />
                {/* câble + charge */}
                <g className="cb-hook" style={{ animationDelay: `${delaySlew * 0.4}s` }}>
                  <line className="cb-cable" x1={tc} y1={top} x2={tc} y2={top + 170} />
                  {load === "beam" && <rect className="cb-load cb-load-beam" x={tc - 26} y={top + 158} width="52" height="9" />}
                  {load === "pallet" && (
                    <g className="cb-load cb-load-pallet">
                      <rect x={tc - 15} y={top + 140} width="30" height="7" />
                      <rect x={tc - 15} y={top + 148} width="30" height="7" />
                      <rect x={tc - 15} y={top + 156} width="30" height="7" />
                    </g>
                  )}
                  {load === "block" && <rect className="cb-load cb-load-block" x={tc - 13} y={top + 152} width="26" height="20" />}
                </g>
              </>
            );
          })()}
        </g>
      </g>
      {/* clignotant */}
      <circle className="cb-beacon" cx={x} cy={top - 47} r="5" />
    </g>
  );
}

function MobileCrane() {
  const x = 1100;
  const top = GROUND - 150;
  return (
    <g className="cb-crane cb-m-hide">
      <line className="cb-ct" x1={x} y1={GROUND} x2={x} y2={top} />
      <g className="cb-mcr" style={{ transformOrigin: `${x}px ${top}px` } as CSSProperties}>
        <line className="cb-ct" x1={x} y1={top} x2={x + 120} y2={top} />
        <line className="cb-ct" x1={x} y1={top} x2={x - 34} y2={top + 6} opacity=".7" />
        <rect className="cb-cw" x={x - 40} y={top - 4} width="14" height="18" />
        <g className="cb-trolley" style={{ "--tx": "60px" } as CSSProperties}>
          <rect x={x + 70} y={top - 5} width="14" height="9" className="cb-ct-fill" />
          <g className="cb-hook" style={{ animationDuration: "4.2s" }}>
            <line className="cb-cable" x1={x + 77} y1={top} x2={x + 77} y2={top + 120} />
            <rect className="cb-load cb-load-block" x={x + 64} y={top + 110} width="22" height="16" />
          </g>
        </g>
      </g>
      <circle className="cb-beacon" cx={x} cy={top - 10} r="4" />
    </g>
  );
}

/* ------------------------------------------------------------------ */
/*  Ouvriers                                                           */
/* ------------------------------------------------------------------ */

function Figure({ arm }: { arm?: boolean }) {
  return (
    <g className="cb-fig">
      <circle className="cb-helmet" cx="0" cy="-25" r="3.6" />
      <line x1="0" y1="-21" x2="0" y2="-5" />
      <line className="cb-leg" x1="0" y1="-5" x2="3.5" y2="0" />
      <line className="cb-leg cb-leg-b" x1="0" y1="-5" x2="-3.5" y2="0" />
      {arm ? (
        <line className="cb-arm" x1="0" y1="-18" x2="7" y2="-12" />
      ) : (
        <line x1="0" y1="-18" x2="4" y2="-11" />
      )}
    </g>
  );
}

function Walker({ x, y, dur, delay, rev, cls = "" }: { x: number; y: number; dur: number; delay: number; rev?: boolean; cls?: string }) {
  return (
    <g transform={`translate(${x},${y})`}>
      <g className={`cb-walk ${rev ? "cb-wrev" : ""} ${cls}`} style={{ animationDuration: `${dur}s`, animationDelay: `${delay}s` }}>
        <Figure arm={cls.includes("hammer")} />
      </g>
    </g>
  );
}

/* ------------------------------------------------------------------ */
/*  Machines du premier plan                                            */
/* ------------------------------------------------------------------ */

function Excavator() {
  return (
    <g transform="translate(930,556)" className="cb-mach">
      <rect x="0" y="36" width="132" height="20" rx="9" />
      <rect x="14" y="8" width="100" height="30" rx="5" />
      <rect className="cb-acc" x="80" y="-12" width="34" height="20" rx="4" />
      <circle cx="24" cy="46" r="6" />
      <circle cx="110" cy="46" r="6" />
      <g className="cb-excarm" style={{ transformOrigin: "62px 12px" } as CSSProperties}>
        <line x1="62" y1="12" x2="118" y2="-26" />
        <line x1="118" y1="-26" x2="152" y2="6" />
        <rect x="146" y="2" width="18" height="14" rx="3" />
      </g>
      <ellipse className="cb-dirt" cx="-46" cy="56" rx="44" ry="11" />
    </g>
  );
}

function Mixer() {
  return (
    <g transform="translate(1245,566)" className="cb-mach">
      <line x1="8" y1="0" x2="14" y2="48" />
      <line x1="52" y1="0" x2="46" y2="48" />
      <line x1="8" y1="0" x2="52" y2="0" />
      <g className="cb-drum" style={{ transformOrigin: "30px -18px" } as CSSProperties}>
        <circle cx="30" cy="-18" r="17" />
        <rect className="cb-acc" x="19" y="-35" width="22" height="6" rx="2" />
        <line x1="30" y1="-35" x2="30" y2="-1" opacity=".6" />
        <line x1="13" y1="-18" x2="47" y2="-18" opacity=".6" />
      </g>
      <line x1="46" y1="-6" x2="72" y2="30" className="cb-chute" />
      <line className="cb-pour" x1="72" y1="30" x2="72" y2="52" />
      <ellipse className="cb-dirt" cx="78" cy="54" rx="20" ry="7" />
    </g>
  );
}

function Bulldozer() {
  return (
    <g transform="translate(700,598)" className="cb-bdozer">
      <rect x="0" y="-26" width="120" height="24" rx="6" />
      <rect className="cb-acc" x="18" y="-42" width="34" height="18" rx="4" />
      <rect x="-16" y="-30" width="12" height="30" rx="3" className="cb-blade" />
      <circle cx="26" cy="-2" r="7" />
      <circle cx="92" cy="-2" r="7" />
      <ellipse className="cb-dirt" cx="-58" cy="4" rx="34" ry="9" />
    </g>
  );
}

function Barrier({ x }: { x: number }) {
  return (
    <g transform={`translate(${x},${GROUND - 26})`} className="cb-barrier">
      <line x1="-20" y1="0" x2="-20" y2="26" />
      <line x1="20" y1="0" x2="20" y2="26" />
      <rect x="-30" y="-8" width="60" height="10" rx="2" className="cb-bar" />
    </g>
  );
}

/* ------------------------------------------------------------------ */
/*  Composant principal                                                */
/* ------------------------------------------------------------------ */

export default function ConstructionBackground() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.05 });
  const rm = useReducedMotion();

  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 45, damping: 14 });
  const sy = useSpring(my, { stiffness: 45, damping: 14 });

  useEffect(() => {
    if (rm) return;
    const mq = window.matchMedia("(min-width:768px)");
    const onMove = (e: MouseEvent) => {
      if (!mq.matches) return;
      mx.set((e.clientX / window.innerWidth - 0.5) * 16);
      my.set((e.clientY / window.innerHeight - 0.5) * 16);
    };
    window.addEventListener("mousemove", onMove);
    return () => window.removeEventListener("mousemove", onMove);
  }, [rm, mx, my]);

  const paused = !inView ? " is-paused" : "";
  const still = rm ? " cb-static" : "";

  return (
    <div ref={ref} className={`cb-root${still}${paused}`} aria-hidden="true">
      <div className="cb-horizon" />
      <motion.div className="cb-px" style={rm ? {} : { x: sx, y: sy }}>
        <svg
          className="cb-svg"
          viewBox="0 0 1600 640"
          preserveAspectRatio="xMidYMax slice"
        >
          {/* ============ ARRIÈRE-PLAN (très estompé, cycle lent) ============ */}
          <g className="cb-far">
            <line x1="0" y1={BASE - 40} x2="1600" y2={BASE - 40} className="cb-ground" />
            {FAR.map((b, i) => (
              <Building key={`far${i}`} b={{ ...b, hideM: true }} />
            ))}
            {/* petites grues lointaines */}
            <g transform="translate(660,470)">
              <line x1="0" y1="0" x2="0" y2="-120" className="cb-ct" />
              <line x1="-70" y1="-120" x2="90" y2="-120" className="cb-ct" />
            </g>
            <g transform="translate(1250,480)">
              <line x1="0" y1="0" x2="0" y2="-105" className="cb-ct" />
              <line x1="-60" y1="-105" x2="80" y2="-105" className="cb-ct" />
            </g>
          </g>

          {/* ============ PLAN MOYEN ============ */}
          <line x1="0" y1={BASE} x2="1600" y2={BASE} className="cb-ground" />
          {MID.map((b, i) => (
            <Building key={`mid${i}`} b={b} />
          ))}
          <TowerCrane x={268} dir={1} top={BASE - 300} jib={265} hideM delaySlew={1.2} load="pallet" />
          <TowerCrane x={1330} dir={-1} top={BASE - 330} jib={270} delaySlew={0} load="beam" />
          <TowerCrane x={880} dir={1} top={BASE - 360} jib={240} hideM delaySlew={2.4} load="block" />

          {/* étincelles de soudure */}
          <g className="cb-sparks" transform="translate(1352,292)">
            <line className="cb-spark" x1="0" y1="0" x2="16" y2="-10" />
            <line className="cb-spark" x1="0" y1="0" x2="-14" y2="-14" style={{ animationDelay: "0.4s" }} />
            <line className="cb-spark" x1="0" y1="0" x2="4" y2="-20" style={{ animationDelay: "0.8s" }} />
          </g>

          {/* poussière */}
          {[180, 620, 1050, 1500].map((dx, i) => (
            <ellipse
              key={i}
              className="cb-dust"
              cx={dx}
              cy={BASE - 6}
              rx="60"
              ry="10"
              style={{ animationDelay: `${i * 1.7}s` }}
            />
          ))}

          {/* ============ PREMIER PLAN ============ */}
          <line x1="0" y1={GROUND} x2="1600" y2={GROUND} className="cb-ground cb-ground-near" />
          <MobileCrane />
          <Excavator />
          <Mixer />
          <Bulldozer />
          <Barrier x={470} />
          <Barrier x={830} />
          <Barrier x={1210} />

          {/* ouvriers au sol */}
          <Walker x={360} y={BASE} dur={26} delay={0} />
          <Walker x={760} y={BASE} dur={19} delay={-7} rev cls="cb-m-hide" />
          <Walker x={1090} y={BASE} dur={31} delay={-13} cls="cb-m-hide" />
          <Walker x={1470} y={BASE} dur={22} delay={-4} rev cls="hammer cb-m-hide" />
          {/* ouvrier qui monte à l'échafaudage */}
          <g transform="translate(596,430)">
            <g className="cb-climb">
              <Figure />
            </g>
          </g>
          {/* ouvrier soudure près de la grue */}
          <g transform="translate(1290,BASE)">
            <g className="cb-bob">
              <Figure arm />
            </g>
          </g>
          <g className="cb-sparks" transform="translate(1298,BASE-24)">
            <line className="cb-spark" x1="0" y1="0" x2="10" y2="-8" />
            <line className="cb-spark" x1="0" y1="0" x2="-8" y2="-12" style={{ animationDelay: "0.5s" }} />
          </g>

          {/* camion */}
          <Truck />
        </svg>
      </motion.div>
      {/* voile de lisibilité */}
      <div className="cb-veil" />
    </div>
  );
}

function Truck() {
  return (
    <g className="cb-truck">
      <rect x="0" y="586" width="150" height="34" rx="4" />
      <rect x="108" y="596" width="52" height="24" rx="6" />
      <rect className="cb-acc" x="114" y="600" width="22" height="10" rx="2" />
      <line x1="108" y1="596" x2="108" y2="620" />
      <circle cx="38" cy="622" r="9" />
      <circle cx="86" cy="622" r="9" />
      <circle cx="126" cy="622" r="9" />
      <circle cx="146" cy="622" r="9" />
    </g>
  );
}

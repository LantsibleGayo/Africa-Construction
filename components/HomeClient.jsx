"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  motion,
  useScroll,
  useTransform,
  useSpring,
  useMotionValue,
  useReducedMotion,
} from "framer-motion";
import SiteHeader from "./SiteHeader";
import SiteFooter from "./SiteFooter";
import ContactSection from "./ContactSection";
import ProductCarousel from "./ProductCarousel";
import ConstructionBackground from "./ConstructionBackground";

const LOGO_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-30 -60 690 635" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Logo maison Afrique" style="background:#0a1a33">
  <style>
    .wipe  { transform-box: fill-box; transform-origin: 50% 100%; animation: wipe 1s cubic-bezier(.22,1,.36,1) .25s both; }
    .house { transform-box: fill-box; transform-origin: 50% 100%; animation: pop 1.1s cubic-bezier(.34,1.56,.64,1) .25s both; }
    .hole  { transform-box: fill-box; transform-origin: 50% 50%; animation: iris 1.5s cubic-bezier(.22,1,.36,1) 1s both, breathe 5s ease-in-out 2.9s infinite; }
    .tip   { animation: drop 1.5s cubic-bezier(.3,.7,.4,1) 1.3s both, bob 5s ease-in-out 3.2s infinite; }
    .all   { transform-box: view-box; transform-origin: 50% 55%; animation: settle .9s ease-in-out 2.4s both; }
    .ring  { fill: none; stroke: #f7801e; stroke-width: 2; vector-effect: non-scaling-stroke; transform-box: fill-box; transform-origin: 50% 50%; animation: ring 1.6s cubic-bezier(.2,.7,.2,1) 1s both; }
    .ring.r2 { animation-delay: 1.25s; stroke-width: 1.2; }
    .dot   { fill: #ffc58a; animation: burst 1.2s cubic-bezier(.15,.7,.3,1) both; }
    .cam   { transform-box: view-box; transform-origin: 318px 330px; animation: cam 4.6s both; }
    .glow  { transform-box: fill-box; transform-origin: 50% 50%; animation: glowin 1.6s ease-out 1s both, pulse 4.5s ease-in-out 2.6s infinite alternate; }
    .orbit { fill: none; stroke: #f7801e; stroke-width: 1.6; stroke-linecap: round; stroke-dasharray: 1 13; transform-box: fill-box; transform-origin: 50% 50%; animation: orbin 1.2s ease 2.2s both, spin 70s linear 2.2s infinite; }
    .ember { fill: #ffb878; animation: ember 3.6s ease-out infinite both; }
    .name  { font: 700 44px system-ui, sans-serif; letter-spacing: .22em; fill: #f7801e; text-anchor: middle; animation: nameup .9s cubic-bezier(.22,1,.36,1) 2.7s both; }
    .rule  { fill: #f7801e; transform-box: fill-box; transform-origin: 50% 50%; animation: rulein .8s cubic-bezier(.22,1,.36,1) 3s both; }
    @keyframes cam    { 0% { transform: scale(.55) rotate(-6deg); animation-timing-function: cubic-bezier(.3,.1,.3,1); } 35% { transform: scale(.92) rotate(-2deg); animation-timing-function: cubic-bezier(.5,0,.2,1); } 66% { transform: scale(1.27) rotate(2deg); animation-timing-function: cubic-bezier(.3,.1,.2,1); } 100% { transform: scale(1.1) rotate(0); } }
    @keyframes glowin { from { opacity: 0; transform: scale(.6); } to { opacity: .3; transform: scale(1); } }
    @keyframes pulse  { from { opacity: .3; transform: scale(.96); } to { opacity: .55; transform: scale(1.1); } }
    @keyframes orbin  { from { opacity: 0; } to { opacity: .55; } }
    @keyframes spin   { to { transform: rotate(360deg); } }
    @keyframes breathe { 0%,100% { transform: scale(1); } 50% { transform: scale(1.028); } }
    @keyframes bob    { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-6px); } }
    @keyframes ember  { 0% { transform: translate(0,0) scale(1); opacity: 0; } 18% { opacity: .85; } 100% { transform: translate(var(--ex),-120px) scale(.2); opacity: 0; } }
    @keyframes wipe   { from { transform: scaleY(0); } to { transform: scaleY(1); } }
    @keyframes fade   { from { opacity: 0; } to { opacity: 1; } }
    @keyframes pop    { from { transform: scale(.88); } to { transform: scale(1); } }
    @keyframes iris   { 0% { transform: scale(0) rotate(-28deg); } 60% { transform: scale(1.06) rotate(3deg); } 100% { transform: scale(1) rotate(0); } }
    @keyframes drop   { 0% { transform: translateY(-130px); } 55% { transform: translateY(16px); } 75% { transform: translateY(-6px); } 90% { transform: translateY(3px); } 100% { transform: translateY(0); } }
    @keyframes settle { 0%,100% { transform: scale(1); } 45% { transform: scale(1.03); } }
    @keyframes ring   { 0% { transform: scale(.25); opacity: 0; } 12% { opacity: .75; } 100% { transform: scale(5.5); opacity: 0; } }
    @keyframes burst  { 0% { transform: translate(0,0) scale(1); opacity: 0; } 12% { opacity: 1; } 100% { transform: translate(var(--dx),var(--dy)) scale(.15); opacity: 0; } }
    @keyframes nameup { from { opacity: 0; transform: translateY(26px); } to { opacity: 1; transform: translateY(0); } }
    @keyframes rulein { from { transform: scaleX(0); opacity: 0; } to { transform: scaleX(1); opacity: 1; } }
    @media (prefers-reduced-motion: reduce) { .wipe,.house,.hole,.tip,.all,.ring,.dot,.cam,.glow,.orbit,.ember,.name,.rule { animation: none; } .ring,.dot,.sheen,.glow,.orbit,.ember,.sat { display: none; } }
  </style>
  <defs>
    <path id="africa" d="M233.0,171.9 C233.4,171.4 233.4,171.1 235.2,171.5 C237.1,171.9 241.2,174.2 244.1,174.2 C247.0,174.3 249.9,172.9 252.6,171.9 C255.4,171.0 258.1,169.5 260.4,168.7 C262.7,167.9 264.1,167.5 266.4,167.3 C268.6,167.2 270.9,167.9 273.8,167.8 C276.7,167.6 280.9,166.8 283.8,166.4 C286.7,165.9 289.2,165.1 291.2,165.0 C293.2,164.9 295.2,164.9 295.6,165.9 C296.1,166.9 293.9,169.2 293.8,171.0 C293.7,172.9 295.1,175.4 294.9,177.0 C294.6,178.6 291.9,179.5 292.3,180.7 C292.7,181.9 295.6,183.6 297.5,184.4 C299.4,185.2 301.6,184.8 303.8,185.3 C306.0,185.9 308.7,186.3 310.8,187.6 C312.9,188.9 314.0,191.6 316.4,193.2 C318.8,194.8 323.1,197.3 325.3,197.3 C327.4,197.3 328.7,194.6 329.4,193.2 C330.0,191.8 328.2,190.3 329.4,189.0 C330.5,187.7 334.6,185.7 336.4,185.3 C338.2,184.9 338.9,186.1 340.1,186.7 C341.3,187.3 342.5,188.2 343.8,189.0 C345.2,189.8 346.3,190.8 348.3,191.3 C350.2,191.9 352.8,191.9 355.7,192.2 C358.6,192.6 363.0,193.3 365.7,193.2 C368.3,193.1 370.1,191.9 371.6,191.8 C373.1,191.7 374.0,191.6 374.6,192.7 C375.2,193.9 375.1,196.9 375.3,198.7 C375.6,200.5 375.4,201.5 376.1,203.3 C376.7,205.2 378.0,207.5 379.0,209.8 C380.1,212.1 381.1,214.3 382.4,217.2 C383.6,220.0 385.3,223.8 386.4,226.9 C387.6,230.0 388.4,232.4 389.4,235.7 C390.5,239.0 391.4,243.7 392.7,246.7 C394.0,249.8 395.8,251.1 397.2,254.1 C398.6,257.2 399.7,262.5 401.3,265.2 C402.9,267.9 404.8,268.3 406.8,270.3 C408.8,272.3 411.8,275.1 413.1,277.2 C414.5,279.4 414.2,281.3 415.0,283.2 C415.8,285.2 416.8,287.8 417.9,288.8 C419.1,289.8 419.8,289.7 421.6,289.2 C423.5,288.8 426.5,286.7 429.1,286.0 C431.7,285.3 434.6,285.6 437.2,285.1 C439.8,284.5 443.5,282.1 444.6,282.8 C445.7,283.5 444.1,287.1 443.9,289.2 C443.6,291.4 443.9,293.9 443.1,295.7 C442.4,297.6 440.9,297.6 439.4,300.3 C438.0,303.0 436.7,308.0 434.6,311.9 C432.6,315.7 429.2,320.7 427.2,323.4 C425.2,326.1 424.6,326.3 422.8,328.0 C420.9,329.7 417.8,331.7 416.1,333.6 C414.4,335.4 413.8,337.0 412.4,339.1 C411.0,341.2 408.8,344.2 407.6,346.0 C406.3,347.9 405.9,348.6 405.0,350.2 C404.0,351.8 402.8,353.7 402.0,355.7 C401.2,357.8 400.4,360.5 400.2,362.7 C399.9,364.8 400.3,366.4 400.5,368.7 C400.7,371.0 400.8,373.8 401.3,376.5 C401.8,379.2 402.9,381.8 403.5,384.8 C404.1,387.9 404.7,391.5 405.0,395.0 C405.3,398.5 406.3,402.5 405.3,405.6 C404.4,408.7 401.9,411.0 399.4,413.5 C396.9,415.9 392.7,417.9 390.1,420.4 C387.6,422.9 385.0,425.6 384.2,428.7 C383.4,431.8 385.0,435.6 385.3,438.9 C385.7,442.1 387.8,445.6 386.4,448.1 C385.1,450.7 379.0,452.6 377.2,454.1 C375.4,455.7 375.8,455.3 375.7,457.4 C375.6,459.4 377.8,463.6 376.8,466.6 C375.8,469.6 371.6,472.9 369.8,475.4 C368.0,477.8 368.0,479.0 366.1,481.4 C364.1,483.8 360.7,487.7 358.3,489.7 C355.8,491.7 352.6,492.6 351.2,493.4 C349.8,494.2 351.6,494.1 349.7,494.3 C347.9,494.5 343.6,494.2 340.1,494.8 C336.6,495.4 331.8,497.8 329.0,498.0 C326.2,498.2 324.4,496.8 323.4,496.2 C322.4,495.5 323.4,495.3 323.1,493.8 C322.8,492.4 321.9,489.6 321.6,487.4 C321.3,485.1 322.1,483.5 321.2,480.4 C320.3,477.4 317.7,472.8 316.0,469.4 C314.3,466.0 312.4,464.4 311.2,460.1 C310.0,455.8 309.7,448.2 308.6,443.5 C307.6,438.8 306.4,435.4 304.9,432.0 C303.4,428.5 300.4,425.8 299.3,422.7 C298.3,419.6 298.5,416.0 298.6,413.5 C298.7,410.9 299.0,409.8 299.7,407.5 C300.5,405.2 302.2,401.8 303.0,399.6 C303.8,397.5 304.4,398.2 304.5,394.5 C304.7,390.9 304.4,382.8 303.8,377.9 C303.2,373.0 301.7,368.1 300.8,365.0 C300.0,361.9 299.5,361.4 298.6,359.4 C297.7,357.5 297.1,356.0 295.6,353.4 C294.2,350.9 291.4,346.4 290.1,344.2 C288.7,342.0 287.5,342.0 287.5,340.5 C287.4,339.0 289.1,337.4 289.7,335.4 C290.3,333.5 291.1,331.0 291.2,329.0 C291.3,327.0 290.5,325.1 290.4,323.4 C290.4,321.7 291.5,320.0 290.8,318.8 C290.1,317.6 288.0,316.8 286.4,316.5 C284.7,316.2 282.7,316.8 280.8,317.0 C279.0,317.1 276.8,318.3 275.2,317.4 C273.7,316.6 272.8,313.5 271.5,311.9 C270.2,310.3 269.3,308.2 267.5,307.7 C265.6,307.3 262.6,308.4 260.4,309.1 C258.2,309.8 256.3,310.8 254.1,311.9 C252.0,312.9 249.8,315.4 247.4,315.6 C245.1,315.7 242.5,312.8 240.0,312.8 C237.6,312.8 234.9,314.9 232.6,315.6 C230.3,316.3 228.4,317.5 226.3,317.0 C224.2,316.4 221.9,313.8 220.0,312.3 C218.1,310.9 216.4,309.6 214.8,308.2 C213.2,306.8 211.9,305.7 210.4,304.0 C208.9,302.3 207.0,299.8 205.9,298.0 C204.9,296.2 205.2,295.2 204.1,293.4 C203.0,291.6 201.0,289.5 199.3,287.4 C197.5,285.2 194.8,282.5 193.7,280.5 C192.7,278.4 193.6,276.8 193.0,274.9 C192.3,273.1 189.9,271.3 190.0,269.4 C190.1,267.5 192.9,265.5 193.7,263.4 C194.5,261.2 194.5,258.8 194.8,256.4 C195.1,254.1 196.1,252.1 195.6,249.5 C195.1,247.0 192.0,243.9 191.9,241.2 C191.7,238.5 193.8,235.6 194.4,233.4 C195.1,231.1 195.0,230.1 195.9,227.8 C196.9,225.5 198.3,222.1 200.0,219.5 C201.7,216.9 204.8,214.0 205.9,212.1 C207.1,210.3 205.8,209.8 207.0,208.4 C208.3,207.0 211.3,205.7 213.4,203.8 C215.4,201.9 218.4,198.9 219.3,196.9 C220.1,194.9 217.9,193.8 218.5,191.8 C219.2,189.8 222.0,186.5 223.4,184.9 C224.7,183.2 225.6,182.9 226.7,182.1 C227.7,181.3 228.7,181.5 229.7,180.2 C230.6,179.0 232.1,176.1 232.6,174.7 C233.2,173.3 232.6,172.5 233.0,171.9 Z"/>
    <clipPath id="below"><rect x="0" y="385" width="600" height="400"/></clipPath>
    <mask id="cut" maskUnits="userSpaceOnUse" x="0" y="0" width="600" height="600">
      <rect width="600" height="600" fill="#fff"/>
      <use class="hole" href="#africa" fill="#000"/>
    </mask>
    <mask id="build" maskUnits="userSpaceOnUse" x="0" y="0" width="600" height="600">
      <rect class="wipe" x="0" y="30" width="600" height="360" fill="#fff"/>
    </mask>
    <mask id="shape" maskUnits="userSpaceOnUse" x="0" y="0" width="600" height="600">
      <rect width="600" height="600" fill="#000"/>
      <path fill="#fff" stroke="#fff" stroke-width="22" stroke-linejoin="round" d="M315,44 L166,190 L166,374 L464,374 L464,190 Z"/>
      <use class="hole" href="#africa" fill="#000"/>
      <g clip-path="url(#below)"><use class="tip" href="#africa" fill="#fff"/></g>
    </mask>
    <radialGradient id="glow"><stop offset="0" stop-color="#f7801e" stop-opacity=".55"/><stop offset=".55" stop-color="#f7801e" stop-opacity=".12"/><stop offset="1" stop-color="#f7801e" stop-opacity="0"/></radialGradient>
    <linearGradient id="sheen" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="110" y2="-60" gradientTransform="translate(-300 0)">
      <stop offset="0" stop-color="#fff" stop-opacity="0"/>
      <stop offset=".5" stop-color="#fff" stop-opacity=".32"/>
      <stop offset="1" stop-color="#fff" stop-opacity="0"/>
      <animateTransform attributeName="gradientTransform" type="translate"
        values="-300 0; 520 0; 520 0" keyTimes="0;.22;1" dur="5s" begin="3.2s" repeatCount="indefinite"
        calcMode="spline" keySplines=".45 0 .25 1; 0 0 1 1"/>
    </linearGradient>
  </defs>
  <rect x="-30" y="-60" width="690" height="635" fill="#0a1a33"/>
  <g class="cam">
  <circle class="glow" cx="315" cy="290" r="300" fill="url(#glow)"/>
  <circle class="orbit" cx="315" cy="290" r="268"/>
  <circle class="sat" r="4.5" cx="0" cy="0" fill="#f7801e" opacity="0">
    <animate attributeName="opacity" from="0" to="1" begin="2.4s" dur=".6s" fill="freeze"/>
    <animateMotion dur="9s" begin="2.4s" repeatCount="indefinite" path="M47,290 a268,268 0 1,1 536,0 a268,268 0 1,1 -536,0"/>
  </circle>
  <circle class="sat" r="3" cx="0" cy="0" fill="#ffc58a" opacity="0">
    <animate attributeName="opacity" from="0" to="1" begin="2.6s" dur=".6s" fill="freeze"/>
    <animateMotion dur="14s" begin="2.6s" repeatCount="indefinite" path="M583,290 a268,268 0 1,0 -536,0 a268,268 0 1,0 536,0"/>
  </circle>
  <circle class="ring" cx="318" cy="330" r="40"/>
  <circle class="ring r2" cx="318" cy="330" r="40"/>
  <circle class="ring r2" style="animation-delay:1.5s" cx="318" cy="330" r="40"/>
  <g class="all">
    <g mask="url(#build)">
      <g class="house">
        <path mask="url(#cut)" fill="#f7801e" stroke="#f7801e" stroke-width="22" stroke-linejoin="round" d="M315,44 L166,190 L166,374 L464,374 L464,190 Z"/>
      </g>
    </g>
    <g clip-path="url(#below)"><use class="tip" href="#africa" fill="#f7801e"/></g>
    <rect class="sheen" x="150" y="20" width="330" height="495" fill="url(#sheen)" mask="url(#shape)"/>
  </g>
  <circle class="dot" style="--dx:37px;--dy:-212px;animation-delay:1.15s" cx="318" cy="330" r="3"/><circle class="dot" style="--dx:156px;--dy:-109px;animation-delay:1.18s" cx="318" cy="330" r="2.4"/><circle class="dot" style="--dx:202px;--dy:36px;animation-delay:1.21s" cx="318" cy="330" r="3"/><circle class="dot" style="--dx:129px;--dy:153px;animation-delay:1.24s" cx="318" cy="330" r="2.4"/><circle class="dot" style="--dx:-20px;--dy:229px;animation-delay:1.27s" cx="318" cy="330" r="3"/><circle class="dot" style="--dx:-149px;--dy:125px;animation-delay:1.30s" cx="318" cy="330" r="2.4"/><circle class="dot" style="--dx:-189px;--dy:-17px;animation-delay:1.33s" cx="318" cy="330" r="3"/><circle class="dot" style="--dx:-132px;--dy:-157px;animation-delay:1.36s" cx="318" cy="330" r="2.4"/><circle class="dot" style="--dx:-112px;--dy:-195px;animation-delay:1.39s" cx="318" cy="330" r="2.8"/><circle class="dot" style="--dx:154px;--dy:72px;animation-delay:1.42s" cx="318" cy="330" r="2"/>
  <circle class="dot" style="--dx:-26px;--dy:-148px;animation-delay:1.50s" cx="318" cy="330" r="2"/><circle class="dot" style="--dx:118px;--dy:-204px;animation-delay:1.53s" cx="318" cy="330" r="2.6"/><circle class="dot" style="--dx:158px;--dy:-28px;animation-delay:1.56s" cx="318" cy="330" r="2"/><circle class="dot" style="--dx:208px;--dy:120px;animation-delay:1.59s" cx="318" cy="330" r="2.6"/><circle class="dot" style="--dx:44px;--dy:164px;animation-delay:1.62s" cx="318" cy="330" r="2"/><circle class="dot" style="--dx:-122px;--dy:212px;animation-delay:1.65s" cx="318" cy="330" r="2.6"/><circle class="dot" style="--dx:-159px;--dy:43px;animation-delay:1.68s" cx="318" cy="330" r="2"/><circle class="dot" style="--dx:-216px;--dy:-101px;animation-delay:1.71s" cx="318" cy="330" r="2.6"/><circle class="dot" style="--dx:-59px;--dy:-162px;animation-delay:1.74s" cx="318" cy="330" r="2"/><circle class="dot" style="--dx:-197px;--dy:-138px;animation-delay:1.77s" cx="318" cy="330" r="2.6"/>
  <circle class="ember" style="--ex:10px;animation-delay:3.00s;animation-duration:3.40s" cx="190" cy="350" r="2.2"/><circle class="ember" style="--ex:-10px;animation-delay:3.41s;animation-duration:3.65s" cx="235" cy="372" r="1.8"/><circle class="ember" style="--ex:18px;animation-delay:3.82s;animation-duration:3.90s" cx="285" cy="300" r="2.4"/><circle class="ember" style="--ex:-24px;animation-delay:4.23s;animation-duration:4.15s" cx="340" cy="372" r="1.8"/><circle class="ember" style="--ex:-18px;animation-delay:4.64s;animation-duration:3.40s" cx="395" cy="340" r="2.2"/><circle class="ember" style="--ex:-18px;animation-delay:5.05s;animation-duration:3.65s" cx="440" cy="370" r="2"/><circle class="ember" style="--ex:24px;animation-delay:5.46s;animation-duration:3.90s" cx="215" cy="250" r="2"/><circle class="ember" style="--ex:-18px;animation-delay:5.87s;animation-duration:4.15s" cx="420" cy="260" r="2.2"/><circle class="ember" style="--ex:10px;animation-delay:6.28s;animation-duration:3.40s" cx="315" cy="120" r="1.8"/><circle class="ember" style="--ex:24px;animation-delay:6.69s;animation-duration:3.65s" cx="255" cy="160" r="2"/><circle class="ember" style="--ex:-18px;animation-delay:7.10s;animation-duration:3.90s" cx="385" cy="170" r="2"/>
  <g class="nameG">
    <text class="name" x="315" y="540" textLength="560" lengthAdjust="spacingAndGlyphs">AFRICA CONSTRUCTION</text>
    <rect class="rule" x="215" y="556" width="200" height="3" rx="1.5"/>
  </g>
  </g>
</svg>`;

export default function HomeClient({ houseItems, projectItems }) {
  const [phase, setPhase] = useState("intro"); // intro | out | done
  const [take, setTake] = useState(0);
  const [isMobile, setIsMobile] = useState(false);
  const rm = useReducedMotion();
  const heroRef = useRef(null);

  useEffect(() => {
    const f = () => setIsMobile(window.innerWidth < 640);
    f();
    window.addEventListener("resize", f);
    return () => window.removeEventListener("resize", f);
  }, []);

  const show = phase === "done";
  const anim = rm ? "show" : show ? "show" : "hidden";
  const ini = rm ? false : "hidden";
  const d = isMobile ? 0.5 : 1;

  // ---- sortie liée au scroll ----
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const sp = useSpring(scrollYProgress, { stiffness: 110, damping: 26 });
  const l1x = useTransform(sp, [0, 1], [0, -140 * d]);
  const l2x = useTransform(sp, [0, 1], [0, 140 * d]);
  const outOp = useTransform(sp, [0, 0.65], [1, 0]);
  const subY = useTransform(sp, [0, 1], [0, -60]);
  const subO = useTransform(sp, [0, 0.7], [1, 0]);
  const subBlur = useTransform(sp, [0, 0.75], ["blur(0px)", "blur(8px)"]);
  const ctaY = useTransform(sp, [0, 1], [0, 70]);
  const ctaS = useTransform(sp, [0, 1], [1, 0.85]);
  const ctaO = useTransform(sp, [0, 0.7], [1, 0]);
  const bossX = useTransform(sp, [0, 1], [0, 120]);
  const bossO = useTransform(sp, [0, 0.9], [1, 0.2]);
  const barS = useTransform(sp, [0, 0.4], [1, 0]);
  const nameYO = useTransform(sp, [0, 0.55], [0, -24]);
  const nameOO = useTransform(sp, [0, 0.55], [1, 0]);

  // ---- parallaxe souris (fond) ----
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const gx = useSpring(mx, { stiffness: 60, damping: 20 });
  const gy = useSpring(my, { stiffness: 60, damping: 20 });
  const onMouseMove = (e) => {
    if (isMobile || rm) return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set(((e.clientX - r.left) / r.width - 0.5) * 20);
    my.set(((e.clientY - r.top) / r.height - 0.5) * 20);
  };

  const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;
  useIsoLayoutEffect(() => {
    let seen = false;
    try {
      seen = !!sessionStorage.getItem("ac-intro-seen");
    } catch {}
    if (seen || rm) {
      setPhase("done");
      return;
    }
    const t1 = setTimeout(() => setPhase("out"), 5400);
    const t2 = setTimeout(() => {
      setPhase("done");
      try {
        sessionStorage.setItem("ac-intro-seen", "1");
      } catch {}
    }, 6100);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [rm]);

  useEffect(() => {
    const els = document.querySelectorAll(".reveal");
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        }),
      { threshold: 0.15 }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [phase]);

  const skip = () => {
    try {
      sessionStorage.setItem("ac-intro-seen", "1");
    } catch {}
    setPhase("out");
    setTimeout(() => setPhase("done"), 650);
  };

  return (
    <>
      <SiteHeader />

      <main>
        <section
          id="accueil"
          ref={heroRef}
          className={`hero ${phase === "done" ? "revealed" : ""}`}
          onMouseMove={onMouseMove}
        >
          <motion.div
            className="hero-glow"
            style={rm ? {} : { x: gx, y: gy }}
            aria-hidden="true"
          />
          <ConstructionBackground />
          <div className="hero-grid">
            <div className="hero-text">
              <h1>
                <motion.span
                  className="ht-line"
                  style={rm ? {} : { x: l1x, opacity: outOp }}
                >
                  <LineWords text="Achetez vos maisons" anim={anim} rm={rm} delay={0.9} />
                </motion.span>
                <motion.span
                  className="ht-line"
                  style={rm ? {} : { x: l2x, opacity: outOp }}
                >
                  <LineWords text="chez " anim={anim} rm={rm} delay={1.05} />
                  <ClipBrand show={show} rm={rm} text="Africa" />
                  {" "}
                  <span className="ht-split">
                    <ClipBrand show={show} rm={rm} text="Construction." />
                  </span>
                </motion.span>
              </h1>
              <motion.div
                style={rm ? {} : { y: subY, opacity: subO, filter: subBlur }}
              >
                <motion.p
                  className="sub"
                  variants={subVar}
                  initial={ini}
                  animate={anim}
                >
                  Africa Construction vous propose des maisons de qualité et vous
                  accompagne dans la réalisation de votre rêve immobilier.
                </motion.p>
              </motion.div>
              <motion.div
                className="cta"
                style={rm ? {} : { y: ctaY, scale: ctaS, opacity: ctaO }}
              >
                <Magnetic anim={anim} rm={rm} delay={1.5}>
                  <a className={`btn primary ${show && !rm ? "halo" : ""}`} href="#catalogue">Nos maisons en vente</a>
                </Magnetic>
                <Magnetic key={isMobile ? "m" : "d"} anim={anim} rm={rm} delay={1.65} side={!isMobile}>
                  <a className="btn ghost" href="#contact">Nous contacter</a>
                </Magnetic>
              </motion.div>
            </div>
            <motion.figure
              className="boss"
              style={rm ? {} : { x: isMobile ? 0 : bossX, opacity: bossO }}
            >
              <motion.div
                className="boss-in"
                initial={ini ? { x: 160 * d, scale: 1.15, opacity: 0 } : false}
                animate={show ? { x: 0, scale: 1, opacity: 1 } : {}}
                transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1], delay: 0.5 }}
              >
                <motion.div
                  className="boss-orb"
                  initial={ini ? { scale: 0.4, opacity: 0 } : false}
                  animate={show ? { scale: 1, opacity: 1 } : {}}
                  transition={{ duration: 1.4, ease: "easeOut", delay: 0.9 }}
                />
                <div className="boss-frame">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/images/boss-hkk.png" alt="Le boss de Africa Construction" />
                  <div className="boss-name" aria-hidden="true">
                    <motion.span
                      className="bn-bar"
                      style={rm ? { transformOrigin: "top" } : { scaleY: barS, transformOrigin: "top" }}
                      initial={ini ? { scaleY: 0 } : false}
                      animate={show ? { scaleY: 1 } : {}}
                      transition={{ duration: 0.6, delay: 1.7 }}
                    />
                    <motion.span
                      className="bn-text"
                      style={rm ? {} : { y: nameYO, opacity: nameOO }}
                    >
                      <Chars text="HODOR" cls="bn-first" start={1.9} show={show} rm={rm} />
                      <Chars text="KOSSI KEPHAS" cls="bn-last" start={2.05} show={show} rm={rm} />
                    </motion.span>
                  </div>
                </div>
              </motion.div>
            </motion.figure>
          </div>
        </section>

        <ProductCarousel
          items={houseItems}
          variant="house"
          id="catalogue"
        />

        <ProductCarousel
          items={projectItems}
          variant="project"
          kicker="Portfolio"
          title="Réalisations"
          lead="Quelques projets livrés avec succès."
          id="realisations"
        />

        <ContactSection />
      </main>

      <SiteFooter />

      {phase !== "done" && (
        <div className={`intro ${phase === "out" ? "leaving" : ""}`}>
          <div id="stage" key={take} dangerouslySetInnerHTML={{ __html: LOGO_SVG }} />
          <button id="skip" type="button" onClick={skip}>Passer</button>
        </div>
      )}
    </>
  );
}



/* ---------- Helpers d'animation hero ---------- */

const wordVar = {
  hidden: { y: "110%" },
  show: { y: "0%", transition: { type: "spring", stiffness: 320, damping: 26 } },
};

const lineVar = {
  hidden: {},
  show: { transition: { staggerChildren: 0.09, delayChildren: 0 } },
};

const subVar = {
  hidden: { opacity: 0, y: 26, filter: "blur(8px)" },
  show: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.9, delay: 1.3, ease: [0.22, 1, 0.36, 1] },
  },
};

function LineWords({ text, anim, rm, delay = 0 }) {
  const words = text.split(" ");
  return (
    <motion.span
      className="ht-inner"
      variants={rm ? {} : lineVar}
      initial={rm ? false : "hidden"}
      animate={anim}
      transition={{ delayChildren: delay }}
    >
      {words.map((w, i) => (
        <span className="w-mask" key={i}>
          <motion.span className="w-in" variants={rm ? {} : wordVar}>
            {w}
            {i < words.length - 1 ? "\u00A0" : ""}
          </motion.span>
        </span>
      ))}
    </motion.span>
  );
}

function ClipBrand({ show, rm, text }) {
  return (
    <span className="brand-wrap">
      <motion.span
        className="ht-brand-clip"
        initial={rm ? false : { clipPath: "inset(0 100% 0 0)" }}
        animate={show || rm ? { clipPath: "inset(0 0% 0 0)" } : {}}
        transition={{ duration: 0.9, delay: 1.35, ease: [0.22, 1, 0.36, 1] }}
      >
        {text}
      </motion.span>
      <motion.span
        className="brand-flash"
        aria-hidden="true"
        initial={rm ? false : { opacity: 0 }}
        animate={show && !rm ? { opacity: [0, 0.7, 0] } : { opacity: 0 }}
        transition={{ delay: 2.1, duration: 0.55 }}
      />
    </span>
  );
}

function Magnetic({ children, anim, rm, delay = 0, side = false }) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 180, damping: 14, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 180, damping: 14, mass: 0.4 });
  return (
    <motion.span
      className="magnetic"
      style={rm ? {} : { x: sx, y: sy }}
      onMouseMove={
        rm
          ? undefined
          : (e) => {
              const r = e.currentTarget.getBoundingClientRect();
              x.set((e.clientX - r.left - r.width / 2) * 0.18);
              y.set((e.clientY - r.top - r.height / 2) * 0.3);
            }
      }
      onMouseLeave={rm ? undefined : () => { x.set(0); y.set(0); }}
      initial={rm ? false : side ? { x: -34, opacity: 0 } : { y: 46, opacity: 0 }}
      animate={anim === "show" ? { x: 0, y: 0, opacity: 1 } : {}}
      transition={
        side
          ? { duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }
          : { type: "spring", stiffness: 260, damping: 18, delay }
      }
    >
      {children}
    </motion.span>
  );
}

function Chars({ text, cls, start, show, rm }) {
  return (
    <span className={cls}>
      {text.split("").map((c, i) => (
        <motion.span
          key={i}
          className="bn-char"
          aria-hidden="true"
          initial={rm ? false : { opacity: 0, y: 10, filter: "blur(4px)" }}
          animate={show || rm ? { opacity: 1, y: 0, filter: "blur(0px)" } : {}}
          transition={{ duration: 0.4, delay: start + i * 0.045 }}
        >
          {c === " " ? "\u00A0" : c}
        </motion.span>
      ))}
    </span>
  );
}

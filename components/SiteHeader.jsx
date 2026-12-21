"use client";

import { useState } from "react";
import Link from "next/link";

const LINKS = [
  ["Accueil", "/"],
  ["Catalogue", "/#catalogue"],
  ["Réalisations", "/#realisations"],
  ["Contact", "/#contact"],
];

export default function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="nav in">
      <Link
        className="brand"
        href="/"
        aria-label="Africa Construction"
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="brand-logo" src="/images/logo.svg" alt="" />
        <span className="brand-name">AFRICA <span>CONSTRUCTION</span></span>
      </Link>
      <button
        className={`nav-toggle ${menuOpen ? "open" : ""}`}
        type="button"
        aria-label="Menu"
        aria-expanded={menuOpen}
        onClick={() => setMenuOpen((o) => !o)}
      >
        <span /><span /><span />
      </button>
      <nav className={menuOpen ? "open" : ""}>
        {LINKS.map(([label, href]) => (
          <Link key={href} href={href} onClick={() => setMenuOpen(false)}>
            {label}
          </Link>
        ))}
      </nav>
    </header>
  );
}

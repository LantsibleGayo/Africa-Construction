"use client";

import Link from "next/link";
import { useLinkStatus } from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/console-x7k2", label: "Tableau de bord" },
  { href: "/console-x7k2/maisons", label: "Maisons" },
  { href: "/console-x7k2/realisations", label: "Réalisations" },
  { href: "/console-x7k2/parametres", label: "Paramètres" },
];

function NavLink({
  href,
  label,
  active,
}: {
  href: string;
  label: string;
  active: boolean;
}) {
  const { pending } = useLinkStatus();
  return (
    <Link
      href={href}
      prefetch
      aria-current={active ? "page" : undefined}
      className={`${active ? "active" : ""}${pending ? " pending" : ""}`.trim()}
    >
      <span>{label}</span>
      {pending && <span className="a-nav-pending" aria-hidden="true" />}
    </Link>
  );
}

export default function AdminNav() {
  const path = usePathname();
  return (
    <nav className="admin-nav" aria-label="Administration">
      {LINKS.map((l) => {
        const active =
          path === l.href || (l.href !== "/console-x7k2" && path.startsWith(l.href));
        return <NavLink key={l.href} href={l.href} label={l.label} active={active} />;
      })}
    </nav>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

export default function AdminTopLoader() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [active, setActive] = useState(false);
  const [done, setDone] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    // Navigation completed.
    setDone(true);
    const t = setTimeout(() => {
      setActive(false);
      setDone(false);
    }, 180);
    return () => clearTimeout(t);
  }, [pathname, searchParams]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as HTMLElement).closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a) return;
      if (a.target && a.target !== "_self") return;
      if (a.hasAttribute("download")) return;
      const url = new URL(a.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      if (!url.pathname.startsWith("/console-x7k2")) return;
      const same = url.pathname === window.location.pathname && url.search === window.location.search;
      if (same) return;
      if (timer.current) clearTimeout(timer.current);
      setDone(false);
      setActive(true);
    };

    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  return (
    <div className={`a-toploader${active ? " active" : ""}${done ? " done" : ""}`} aria-hidden="true">
      <span className="a-toploader-bar" />
    </div>
  );
}

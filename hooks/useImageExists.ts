"use client";

import { useEffect, useState } from "react";

/** Vérifie qu'une image existe avant de la charger (évite les 404 next/image). */
export function useImageExists(src?: string) {
  const [exists, setExists] = useState(false);

  useEffect(() => {
    if (!src) {
      setExists(false);
      return;
    }
    let alive = true;
    fetch(src, { method: "HEAD" })
      .then((r) => alive && setExists(r.ok))
      .catch(() => alive && setExists(false));
    return () => {
      alive = false;
    };
  }, [src]);

  return exists;
}

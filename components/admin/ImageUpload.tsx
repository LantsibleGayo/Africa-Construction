"use client";

import { useRef, useState } from "react";
import type { DragEvent } from "react";

const MAX_W = 1920;
const MAX_BYTES = 5 * 1024 * 1024;

async function compress(file: File): Promise<Blob> {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, MAX_W / bmp.width);
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bmp.width * scale);
  canvas.height = Math.round(bmp.height * scale);
  canvas.getContext("2d")!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  return new Promise((res, rej) =>
    canvas.toBlob((b) => (b ? res(b) : rej(new Error("Compression impossible"))), "image/webp", 0.8)
  );
}

export default function ImageUpload({
  kind,
  folder,
  images,
  onChange,
}: {
  kind: "maisons" | "realisations";
  folder: string;
  images: string[];
  onChange: (urls: string[]) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [drag, setDrag] = useState(false);
  const dragIdx = useRef<number | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const reorder = (from: number, to: number) => {
    if (from === to || to < 0 || to >= images.length) return;
    const next = [...images];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    onChange(next);
  };

  const onItemDragStart = (i: number) => (e: DragEvent) => {
    dragIdx.current = i;
    e.dataTransfer.effectAllowed = "move";
  };
  const onItemDragOver = (e: DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };
  const onItemDrop = (i: number) => (e: DragEvent) => {
    e.preventDefault();
    if (dragIdx.current !== null) reorder(dragIdx.current, i);
    dragIdx.current = null;
  };

  const upload = async (files: FileList | File[]) => {
    setError("");
    setBusy(true);
    const urls = [...images];
    for (const file of Array.from(files)) {
      if (!file.type.startsWith("image/")) { setError("Seules les images sont acceptées."); continue; }
      if (file.size > MAX_BYTES) { setError(`« ${file.name} » dépasse 5 Mo.`); continue; }
      try {
        const blob = await compress(file);
        const fd = new FormData();
        fd.append("file", new File([blob], "photo.webp", { type: "image/webp" }));
        fd.append("kind", kind);
        fd.append("folder", folder);
        const res = await fetch("/api/upload", { method: "POST", body: fd });
        const data = await res.json();
        if (!res.ok || !data.ok || !data.url) throw new Error(data.error || "upload failed");
        urls.push(data.url);
      } catch {
        setError(`Échec de l'envoi de « ${file.name} ».`);
      }
    }
    onChange(urls);
    setBusy(false);
  };

  const move = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= images.length) return;
    const next = [...images];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };

  return (
    <div className="a-upload">
      <div
        className={`a-drop ${drag ? "drag" : ""}`}
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => { e.preventDefault(); setDrag(false); upload(e.dataTransfer.files); }}
        onClick={() => inputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === "Enter" && inputRef.current?.click()}
        aria-label="Téléverser des photos"
      >
        {busy ? "Envoi en cours…" : "Glissez vos photos ici ou cliquez pour choisir"}
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          hidden
          onChange={(e) => e.target.files && upload(e.target.files)}
        />
      </div>
      {error && <p className="a-error" role="alert">{error}</p>}
      {!!images.length && (
        <ul className="a-gallery">
          {images.map((src, i) => (
            <li key={src} className={i === 0 ? "cover" : ""}
              draggable
              onDragStart={onItemDragStart(i)}
              onDragOver={onItemDragOver}
              onDrop={onItemDrop(i)}
              onDragEnd={() => { dragIdx.current = null; }}
              style={{ cursor: "grab" }}
              title="Glissez pour réordonner - la première photo est la couverture"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt={`Photo ${i + 1}`} loading="lazy" />
              {i === 0 && <span className="a-cover-tag">Couverture</span>}
              <div className="a-gallery-btns">
                <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Déplacer à gauche">←</button>
                <button type="button" onClick={() => move(i, 1)} disabled={i === images.length - 1} aria-label="Déplacer à droite">→</button>
                <button type="button" className="danger" onClick={() => onChange(images.filter((_, j) => j !== i))} aria-label="Supprimer">✕</button>
              </div>
            </li>
          ))}
        </ul>
      )}
      <p className="a-hint">Première photo = couverture. Redimensionnée à 1920 px max, format WebP.</p>
    </div>
  );
}

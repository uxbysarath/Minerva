"use client";
/* eslint-disable @next/next/no-img-element */
import { useState } from "react";

/** Saved covers are often the medium/thumbnail size; ask the source for the sharper one. */
function hires(url: string) {
  if (url.includes("covers.openlibrary.org")) return url.replace(/-M\.jpg/, "-L.jpg");
  // Google serves an "image not available" picture for larger zooms it doesn't have,
  // so keep the size it gave us and only drop the page-curl effect.
  if (url.includes("books.google")) return url.replace(/&edge=curl/, "");
  return url;
}

const SPINES = ["#1f2a44", "#7a3b2e", "#2f5d50", "#8f5d0c", "#4a3f6b", "#3b5b7a", "#6b2f45"];
function spineColor(title: string) {
  let h = 0;
  for (const ch of title) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return SPINES[h % SPINES.length];
}

const BOX = 2 / 3; // the slot every shelf cover sits in; books stand on its bottom edge

/**
 * A book, not a thumbnail: the cover keeps its real proportions (never cropped),
 * and gets a spine hinge, page-edge highlight and shadow.
 * - default: stands on the bottom of a 2:3 slot (for shelves, so a row lines up)
 * - `natural`: sized by the image itself, top-aligned (for the book page)
 */
export default function Cover({
  url,
  title,
  className = "",
  priority = false,
  small = false,
  natural = false,
}: {
  url: string | null;
  title: string;
  className?: string;
  priority?: boolean;
  /** Tiny thumbnails (list rows) keep the lighter image. */
  small?: boolean;
  natural?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const [ratio, setRatio] = useState<number | null>(null);
  const src = url && !small ? hires(url) : url;
  const showImage = Boolean(src) && !failed;

  const img = showImage && (
    <img
      src={src ?? undefined}
      alt={title}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      onLoad={(e) => {
        const { naturalWidth: w, naturalHeight: h } = e.currentTarget;
        // Tiny or absurdly-shaped images are broken covers: show the book spine instead.
        if (!w || !h || w < 60 || h < 80 || w / h > 1.7 || w / h < 0.3) setFailed(true);
        else setRatio(w / h);
      }}
      onError={() => setFailed(true)}
      className={natural ? "block h-auto w-full" : "block h-full w-full"}
      referrerPolicy="no-referrer"
    />
  );
  const placeholder = (
    <div
      className="flex aspect-[2/3] w-full items-center justify-center p-[12%] text-center font-serif leading-snug text-paper/90"
      style={{ background: spineColor(title) }}
    >
      {title}
    </div>
  );

  if (natural) {
    return (
      <div className={`${className}`}>
        <div className="book relative overflow-hidden">{showImage ? img : placeholder}</div>
      </div>
    );
  }

  // Wider-than-slot covers fill the width; taller ones fill the height. Never crop.
  const r = ratio ?? BOX;
  const fit =
    r >= BOX ? { width: "100%", aspectRatio: String(r) } : { height: "100%", aspectRatio: String(r) };

  return (
    <div
      className={`relative flex aspect-[2/3] items-end justify-center ${className}`}
      style={{ perspective: "900px" }}
    >
      <div
        className="book relative overflow-hidden"
        style={showImage ? { ...fit, background: ratio === null ? spineColor(title) : undefined } : { width: "100%", height: "100%" }}
      >
        {showImage ? (
          img
        ) : (
          <div
            className="flex h-full w-full items-center justify-center p-[12%] text-center font-serif text-[0.85em] leading-snug text-paper/90"
            style={{ background: spineColor(title) }}
          >
            {title}
          </div>
        )}
      </div>
    </div>
  );
}

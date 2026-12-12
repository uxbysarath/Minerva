"use client";
/* eslint-disable @next/next/no-img-element */
import { useState } from "react";

/** Saved covers are often the medium/thumbnail size; ask the source for the sharper one. */
function hires(url: string) {
  if (url.includes("covers.openlibrary.org")) return url.replace(/-M\.jpg/, "-L.jpg");
  if (url.includes("books.google")) {
    return url.replace(/zoom=\d/, "zoom=2").replace(/&edge=curl/, "");
  }
  return url;
}

const SPINES = ["#1f2a44", "#7a3b2e", "#2f5d50", "#8f5d0c", "#4a3f6b", "#3b5b7a", "#6b2f45"];
function spineColor(title: string) {
  let h = 0;
  for (const ch of title) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return SPINES[h % SPINES.length];
}

const BOX = 2 / 3; // the slot every cover sits in; books stand on its bottom edge

/**
 * A book, not a thumbnail: the cover keeps its real proportions (never cropped),
 * stands on the bottom of its slot, and gets a spine hinge, page-edge highlight and shadow.
 */
export default function Cover({
  url,
  title,
  className = "",
  priority = false,
  small = false,
}: {
  url: string | null;
  title: string;
  className?: string;
  priority?: boolean;
  /** Tiny thumbnails (list rows) keep the lighter image. */
  small?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const [ratio, setRatio] = useState<number | null>(null);
  const src = url && !small ? hires(url) : url;
  const showImage = Boolean(src) && !failed;

  // Wider-than-slot covers fill the width; taller ones fill the height. Never crop.
  const r = ratio ?? BOX;
  const fit = r >= BOX ? { width: "100%", aspectRatio: String(r) } : { height: "100%", aspectRatio: String(r) };

  return (
    <div className={`relative flex aspect-[2/3] items-end justify-center ${className}`}>
      <div
        className="book relative overflow-hidden"
        style={showImage ? fit : { width: "100%", height: "100%", background: spineColor(title) }}
      >
        {showImage ? (
          <img
            src={src ?? undefined}
            alt={title}
            loading={priority ? "eager" : "lazy"}
            decoding="async"
            onLoad={(e) => {
              const { naturalWidth: w, naturalHeight: h } = e.currentTarget;
              if (w && h) setRatio(w / h);
            }}
            onError={() => setFailed(true)}
            className="block h-full w-full"
            referrerPolicy="no-referrer"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center p-[12%] text-center font-serif text-[0.8em] leading-snug text-paper/90">
            {title}
          </div>
        )}
      </div>
    </div>
  );
}

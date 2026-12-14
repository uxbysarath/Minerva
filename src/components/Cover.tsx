"use client";
/* eslint-disable @next/next/no-img-element */
import { useEffect, useMemo, useRef, useState } from "react";
import { hires, resolveCover } from "@/lib/coverUrl";

const SPINES = ["#1f2a44", "#7a3b2e", "#2f5d50", "#8f5d0c", "#4a3f6b", "#3b5b7a", "#6b2f45"];
function spineColor(title: string) {
  let h = 0;
  for (const ch of title) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return SPINES[h % SPINES.length];
}

const MIN_WIDTH = 200; // px: below this, show the generated cover instead
const BOX = 2 / 3; // the slot every shelf cover sits in; books stand on its bottom edge

/**
 * A real book: cover with a hinge, a spine edge and a page block. Hover lifts it and swings the
 * cover open a little; `opening` swings it fully open (used just before navigating to the book).
 * Images load as they near the screen, then sharpen to about the size they are shown.
 * - default: stands on the bottom of a 2:3 slot (so a row of books shares a baseline)
 * - `natural`: sized by the image itself (the book page)
 */
export default function Cover({
  url,
  title,
  className = "",
  priority = false,
  small = false,
  natural = false,
  isbn = null,
  opening = false,
  width = 480,
}: {
  url: string | null;
  title: string;
  className?: string;
  priority?: boolean;
  /** Tiny thumbnails (list rows) keep the light image. */
  small?: boolean;
  natural?: boolean;
  isbn?: string | null;
  opening?: boolean;
  /** Pixel width to sharpen to (about 2x the CSS width). */
  width?: number;
}) {
  const candidates = useMemo(() => {
    const list: string[] = [];
    const clean = (isbn ?? "").replace(/[^0-9Xx]/g, "");
    if (url) list.push(small ? url : hires(url));
    if (clean.length >= 10) list.push(`https://covers.openlibrary.org/b/isbn/${clean}-${small ? "M" : "L"}.jpg?default=false`);
    return list;
  }, [url, isbn, small]);
  const [idx, setIdx] = useState(0);
  const [ratio, setRatio] = useState<number | null>(null);
  const [upgrade, setUpgrade] = useState<string | null>(null);
  const [near, setNear] = useState(priority);
  const [nw, setNw] = useState<number | null>(null); // natural width of what is showing
  const [settled, setSettled] = useState(false); // the search for a sharper copy has finished
  const src = upgrade ?? candidates[idx] ?? null;
  // Once no sharper copy exists, a cover narrower than this looks worse than a clean title cover.
  const tooSoft = !small && settled && nw !== null && nw < MIN_WIDTH;
  const showImage = Boolean(src) && idx < candidates.length && !tooSoft;
  const ref = useRef<HTMLImageElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const next = () => {
    if (upgrade) return setUpgrade(null);
    setRatio(null);
    setIdx((i) => i + 1);
  };

  function measure(el: HTMLImageElement) {
    const { naturalWidth: w, naturalHeight: h } = el;
    // Tiny or absurdly-shaped images are broken covers: try the next source, then the spine.
    if (!w || !h || w < 60 || h < 80 || w / h > 1.7 || w / h < 0.3) next();
    else {
      setRatio(w / h);
      setNw(w);
    }
  }
  // A cached image can finish loading before React attaches onLoad; read it directly.
  useEffect(() => {
    const el = ref.current;
    if (el && el.complete && el.naturalWidth) measure(el);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src]);

  // Only covers near the screen do any extra work.
  useEffect(() => {
    if (near || !box.current) return;
    const io = new IntersectionObserver(
      (e) => {
        if (e.some((x) => x.isIntersecting)) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: "700px 0px" },
    );
    io.observe(box.current);
    return () => io.disconnect();
  }, [near]);

  useEffect(() => {
    if (small || !near || !url || upgrade || ratio === null) return;
    let live = true;
    resolveCover(url, isbn, width).then((u) => {
      if (!live) return;
      if (u) {
        setNw(null);
        setUpgrade(u);
      }
      setSettled(true);
    });
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [near, ratio]);

  const img = showImage && (
    <img
      src={src ?? undefined}
      alt={title}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      ref={ref}
      onLoad={(e) => measure(e.currentTarget)}
      onError={next}
      className={natural ? "block h-auto w-full" : "block h-full w-full object-cover"}
      referrerPolicy="no-referrer"
      draggable={false}
    />
  );
  const spine = (
    <div
      className="flex h-full w-full items-center justify-center p-[12%] text-center font-serif text-[0.85em] leading-snug text-paper/90"
      style={{ background: spineColor(title) }}
    >
      {title}
    </div>
  );

  const body = (
    <div className="b3d-body" style={natural ? undefined : { position: "absolute", inset: 0 }}>
      <div className="b3d-pages" aria-hidden />
      <div className="b3d-spine" aria-hidden />
      <div className={`b3d-face ${natural ? "" : "absolute inset-0"}`}>
        {showImage ? img : natural ? <div className="aspect-[2/3] w-full">{spine}</div> : spine}
      </div>
    </div>
  );

  if (natural) {
    return (
      <div className={className} ref={box}>
        <div className={`b3d ${opening ? "is-open" : ""}`}>{body}</div>
      </div>
    );
  }

  // Typical trade covers (0.6-0.72) fill the slot so a row lines up; odd shapes keep their proportions.
  const r = ratio ?? BOX;
  const typical = r >= 0.6 && r <= 0.72;
  const fit = typical
    ? { width: "100%", height: "100%" }
    : r >= BOX
      ? { width: "100%", aspectRatio: String(r) }
      : { height: "100%", aspectRatio: String(r) };

  return (
    <div ref={box} className={`relative flex aspect-[2/3] items-end justify-center ${className}`}>
      <div
        className={`b3d ${opening ? "is-open" : ""}`}
        style={showImage ? { ...fit, background: ratio === null ? spineColor(title) : undefined } : { width: "100%", height: "100%" }}
      >
        {body}
      </div>
    </div>
  );
}

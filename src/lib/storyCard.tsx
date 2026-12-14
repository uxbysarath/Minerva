/* eslint-disable @next/next/no-img-element -- these <img> tags render inside next/og, not the browser */
import { ImageResponse } from "next/og";
import { hires } from "@/lib/coverUrl";
import { LOGO_DARK_SVG } from "@/lib/logoSvg";
import * as F from "@/lib/fontData";
import { paletteFromCover } from "@/lib/coverPalette";
import { MOODS, THEMES, type MoodId, type ThemeId } from "@/lib/share";

export type CardInput = {
  title: string;
  authors: string[];
  cover_url: string | null;
  rating: number | null;
  mood: MoodId;
  theme: ThemeId;
  message: string;
  username: string;
  isbn?: string | null;
};

/* ───────────── assets (bundled, never fetched from the network) ───────────── */

const buf = (b64: string) => {
  const b = Buffer.from(b64, "base64");
  return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer;
};
const fonts = async () => [
  { name: "Lora", data: buf(F.loraBold), weight: 700 as const, style: "normal" as const },
  { name: "Lora", data: buf(F.loraItalic), weight: 500 as const, style: "italic" as const },
  { name: "Inter", data: buf(F.inter), weight: 500 as const, style: "normal" as const },
  { name: "Inter", data: buf(F.interBold), weight: 700 as const, style: "normal" as const },
];

const LOGO = `data:image/svg+xml;base64,${Buffer.from(LOGO_DARK_SVG).toString("base64")}`;

/* ───────────── cover handling ───────────── */

type Cover = { src: string; w: number; h: number };

/** PNG and JPEG sizes straight from the bytes, so the cover is placed at its true shape. */
function imageSize(b: Buffer): { w: number; h: number } | null {
  if (b.length > 24 && b.readUInt32BE(0) === 0x89504e47) return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
  if (b[0] === 0xff && b[1] === 0xd8) {
    let i = 2;
    while (i + 9 < b.length) {
      if (b[i] !== 0xff) return null;
      const marker = b[i + 1];
      if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
        return { h: b.readUInt16BE(i + 5), w: b.readUInt16BE(i + 7) };
      }
      i += 2 + b.readUInt16BE(i + 2);
    }
  }
  return null;
}

async function fetchOne(url: string): Promise<(Cover & { bytes: number }) | null> {
  try {
    const res = await fetch(url, {
      signal: AbortSignal.timeout(6000),
      headers: { "user-agent": "Minerva/1.0 (book tracker)" },
    });
    const type = res.headers.get("content-type") ?? "";
    if (!res.ok || !/image\/(jpeg|png)/.test(type)) return null;
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length > 6_000_000) return null;
    const size = imageSize(buf);
    if (!size || size.w < 60 || size.h < 80 || size.w / size.h > 1.7 || size.w / size.h < 0.3) return null;
    return { src: `data:${type.split(";")[0]};base64,${buf.toString("base64")}`, ...size, bytes: buf.length };
  } catch {
    return null;
  }
}

/**
 * The saved cover is usually a small thumbnail (Google's is 128 px wide), which blurs at story size.
 * Try sharper versions of the same cover and keep the biggest one that is really a cover: it must be
 * larger, hold more image data, and keep the same proportions (so a grey "image not available" fails).
 */
async function fetchCover(url: string | null, isbn: string | null): Promise<Cover | null> {
  if (!url) return null;
  const candidates: string[] = [hires(url)];
  if (url.includes("books.google")) {
    const base = hires(url).replace(/&zoom=\d/, "").replace(/&fife=[^&]*/, "");
    candidates.push(`${base}&zoom=1&fife=w900`, `${base}&zoom=0`);
  }
  const clean = (isbn ?? "").replace(/[^0-9Xx]/g, "");
  if (clean.length >= 10) candidates.push(`https://covers.openlibrary.org/b/isbn/${clean}-L.jpg`);

  const got = (await Promise.all([...new Set(candidates)].map(fetchOne))).filter(
    (c): c is Cover & { bytes: number } => c !== null,
  );
  if (!got.length) return null;
  const base = got[0]; // the saved cover itself, if it loaded
  const ratio = (c: Cover) => c.w / c.h;
  const better = got.filter(
    (c) =>
      c === base ||
      (c.w * c.h > base.w * base.h * 1.3 && c.bytes > base.bytes * 1.4 && Math.abs(ratio(c) / ratio(base) - 1) < 0.15),
  );
  const best = better.reduce((a, b) => (b.w * b.h > a.w * a.h ? b : a));
  return { src: best.src, w: best.w, h: best.h };
}

const fit = (c: Cover, maxW: number, maxH: number) => {
  const k = Math.min(maxW / c.w, maxH / c.h);
  return { w: Math.round(c.w * k), h: Math.round(c.h * k) };
};

/* ───────────── pieces ───────────── */

const SPINES = ["#1f2a44", "#7a3b2e", "#2f5d50", "#8f5d0c", "#4a3f6b", "#3b5b7a", "#6b2f45"];
const spineColor = (t: string) => {
  let h = 0;
  for (const ch of t) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return SPINES[h % SPINES.length];
};

const hexA = (hex: string, a: number) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
};

function Stars({ value, size, color, off }: { value: number; size: number; color: string; off: string }) {
  return (
    <div style={{ display: "flex", gap: size * 0.18 }}>
      {[1, 2, 3, 4, 5].map((n) => (
        <svg key={n} width={size} height={size} viewBox="0 0 20 20">
          <path
            d="M10 1.5l2.6 5.5 6 .8-4.4 4.2 1.1 6L10 15l-5.3 3 1.1-6L1.4 7.8l6-.8z"
            fill={n <= value ? color : "none"}
            stroke={n <= value ? color : off}
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
        </svg>
      ))}
    </div>
  );
}

/** The book itself: true proportions, spine hinge, deep shadow. */
function BookObject({ cover, title, w, h, radius = 14 }: { cover: Cover | null; title: string; w: number; h: number; radius?: number }) {
  return (
    <div
      style={{
        display: "flex",
        position: "relative",
        width: w,
        height: h,
        borderRadius: `${radius / 2}px ${radius}px ${radius}px ${radius / 2}px`,
        overflow: "hidden",
        boxShadow: "0 50px 90px rgba(0,0,0,0.55), 0 10px 24px rgba(0,0,0,0.35)",
        background: spineColor(title),
      }}
    >
      {cover ? (
        <img src={cover.src} width={w} height={h} alt="" style={{ width: w, height: h }} />
      ) : (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: w,
            height: h,
            padding: w * 0.12,
            textAlign: "center",
            fontFamily: "Lora",
            fontWeight: 700,
            fontSize: Math.round(w * 0.09),
            color: "rgba(255,255,255,0.92)",
          }}
        >
          {title}
        </div>
      )}
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: Math.round(w * 0.075),
          height: h,
          background: "linear-gradient(90deg, rgba(0,0,0,0.38), rgba(255,255,255,0.22) 62%, rgba(255,255,255,0))",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: w,
          height: h,
          background: "linear-gradient(135deg, rgba(255,255,255,0.18), rgba(255,255,255,0) 45%)",
        }}
      />
    </div>
  );
}

const PLANK = "linear-gradient(180deg, #d9b680 0%, #bb9159 55%, #94693a 100%)";

/* ───────────── 1080 × 1920 story ───────────── */

export async function renderStory(o: CardInput) {
  const [fontData, cover] = await Promise.all([fonts(), fetchCover(o.cover_url, o.isbn ?? null)]);
  const palette = cover ? await paletteFromCover(cover.src) : null;
  const t = palette ?? THEMES[o.theme];
  const m = MOODS[o.mood];
  const box = cover ? fit(cover, 600, 860) : { w: 600, h: 860 };
  const light = !palette && o.theme === "paper";

  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          position: "relative",
          width: 1080,
          height: 1920,
          background: t.from,
          fontFamily: "Inter",
          color: t.text,
          overflow: "hidden",
        }}
      >
        {/* The cover itself, blown up and washed out, becomes the room's colour. */}
        {cover && (
          <img
            src={cover.src}
            width={1500}
            height={2400}
            alt=""
            style={{ position: "absolute", left: -210, top: -240, width: 1500, height: 2400, objectFit: "cover", opacity: light ? 0.28 : 0.32 }}
          />
        )}
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: 1080,
            height: 1920,
            background: `linear-gradient(180deg, ${hexA(t.from, 0.9)} 0%, ${hexA(t.to, 0.82)} 55%, ${hexA(t.from, 0.96)} 100%)`,
          }}
        />
        {/* Warm lamp glow behind the book */}
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 160,
            width: 1080,
            height: 1100,
            background: `radial-gradient(circle at 50% 50%, ${hexA(t.accent, light ? 0.3 : 0.26)} 0%, ${hexA(t.accent, 0)} 62%)`,
          }}
        />

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            position: "relative",
            width: 1080,
            height: 1920,
            padding: "150px 90px 130px",
          }}
        >
          {/* Mood chip */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 16,
              padding: "18px 38px",
              borderRadius: 999,
              border: `2px solid ${hexA(t.text, 0.35)}`,
              background: hexA(t.text, 0.07),
              fontSize: 28,
              fontWeight: 700,
              letterSpacing: 7,
            }}
          >
            <div style={{ display: "flex", width: 14, height: 14, borderRadius: 14, background: t.accent }} />
            {m.chip}
          </div>

          {/* Book on its plank */}
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginTop: 64 }}>
            <div style={{ display: "flex", height: 860, alignItems: "flex-end" }}>
              <BookObject cover={cover} title={o.title} w={box.w} h={box.h} />
            </div>
            <div
              style={{
                display: "flex",
                width: 840,
                height: 30,
                marginTop: -2,
                borderRadius: 6,
                background: PLANK,
                boxShadow: "0 22px 30px rgba(0,0,0,0.45), inset 0 2px 0 rgba(255,255,255,0.4)",
              }}
            />
          </div>

          {/* Words */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              marginTop: 70,
              textAlign: "center",
            }}
          >
            <div
              style={{
                display: "flex",
                fontFamily: "Lora",
                fontWeight: 700,
                fontSize: o.title.length > 38 ? 54 : 66,
                lineHeight: 1.1,
                lineClamp: 2,
                justifyContent: "center",
              }}
            >
              {o.title}
            </div>
            <div style={{ display: "flex", marginTop: 16, fontSize: 34, fontWeight: 500, color: t.soft }}>
              {o.authors.slice(0, 2).join(" · ") || "Unknown author"}
            </div>
            {o.rating ? (
              <div style={{ display: "flex", marginTop: 30 }}>
                <Stars value={o.rating} size={58} color={t.accent} off={hexA(t.text, 0.35)} />
              </div>
            ) : null}
            {o.message ? (
              <div
                style={{
                  display: "flex",
                  marginTop: 38,
                  fontFamily: "Lora",
                  fontStyle: "italic",
                  fontWeight: 500,
                  fontSize: 42,
                  lineHeight: 1.3,
                  lineClamp: 3,
                  justifyContent: "center",
                  maxWidth: 860,
                }}
              >
                {`“${o.message}”`}
              </div>
            ) : null}
          </div>

          {/* Signature */}
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginTop: "auto" }}>
            <img src={LOGO} width={230} height={61} alt="" style={{ opacity: light ? 0 : 1 }} />
            {light && (
              <div style={{ display: "flex", fontFamily: "Lora", fontWeight: 700, fontSize: 48, color: t.text }}>Minerva</div>
            )}
            <div style={{ display: "flex", marginTop: 16, fontSize: 28, fontWeight: 500, color: t.soft, letterSpacing: 1 }}>
              {`@${o.username}  ·  minerva.presdinworks.in`}
            </div>
          </div>
        </div>
      </div>
    ),
    { width: 1080, height: 1920, fonts: fontData },
  );
}

/* ───────────── 1200 × 630 link preview ───────────── */

export async function renderOg(o: CardInput) {
  const [fontData, cover] = await Promise.all([fonts(), fetchCover(o.cover_url, o.isbn ?? null)]);
  const t = (cover && (await paletteFromCover(cover.src))) || THEMES[o.theme];
  const m = MOODS[o.mood];
  const box = cover ? fit(cover, 380, 470) : { w: 330, h: 470 };

  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          width: 1200,
          height: 630,
          padding: "0 90px",
          background: `linear-gradient(135deg, ${t.from}, ${t.to})`,
          color: t.text,
          fontFamily: "Inter",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
          <div style={{ display: "flex", height: 470, alignItems: "flex-end" }}>
            <BookObject cover={cover} title={o.title} w={box.w} h={box.h} radius={10} />
          </div>
          <div style={{ display: "flex", width: 470, height: 20, borderRadius: 4, background: PLANK }} />
        </div>
        <div style={{ display: "flex", flexDirection: "column", marginLeft: 80, flex: 1 }}>
          <div style={{ display: "flex", fontSize: 24, fontWeight: 700, letterSpacing: 6, color: t.accent }}>{m.chip}</div>
          <div style={{ display: "flex", marginTop: 18, fontFamily: "Lora", fontWeight: 700, fontSize: 62, lineHeight: 1.1, lineClamp: 3 }}>
            {o.title}
          </div>
          <div style={{ display: "flex", marginTop: 14, fontSize: 30, color: t.soft }}>{o.authors.slice(0, 2).join(" · ")}</div>
          {o.rating ? (
            <div style={{ display: "flex", marginTop: 24 }}>
              <Stars value={o.rating} size={44} color={t.accent} off={hexA(t.text, 0.35)} />
            </div>
          ) : null}
          <div style={{ display: "flex", marginTop: "auto", paddingTop: 24, fontSize: 26, fontWeight: 500, color: t.soft }}>
            {`@${o.username} on Minerva`}
          </div>
        </div>
      </div>
    ),
    { width: 1200, height: 630, fonts: fontData },
  );
}

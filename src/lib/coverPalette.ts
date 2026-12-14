import "server-only";

export type Palette = { from: string; to: string; text: string; soft: string; accent: string };

const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const d = max - min;
  if (d === 0) return [0, 0, l];
  const s = d / (1 - Math.abs(2 * l - 1));
  let h = 0;
  if (max === r) h = ((g - b) / d) % 6;
  else if (max === g) h = (b - r) / d + 2;
  else h = (r - g) / d + 4;
  return [(h * 60 + 360) % 360, s, l];
}

function hslHex(h: number, s: number, l: number): string {
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    const c = l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    return Math.round(c * 255).toString(16).padStart(2, "0");
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}

const hueGap = (a: number, b: number) => Math.min(Math.abs(a - b), 360 - Math.abs(a - b));

/**
 * The colours of a cover, as a dark two-tone gradient with light text, so the story always looks
 * like it belongs to the book. Returns null if the image can't be read.
 */
export async function paletteFromCover(dataUrl: string): Promise<Palette | null> {
  try {
    const sharp = (await import("sharp")).default;
    const buf = Buffer.from(dataUrl.split(",")[1] ?? "", "base64");
    const px = await sharp(buf).resize(24, 24, { fit: "cover" }).removeAlpha().raw().toBuffer();

    // 12 hue buckets of 30 degrees, plus one for greys. Vivid, mid-tone pixels count most.
    const bucket = Array.from({ length: 13 }, () => ({ w: 0, r: 0, g: 0, b: 0 }));
    let total = 0;
    for (let i = 0; i + 2 < px.length; i += 3) {
      const [h, s, l] = rgbToHsl(px[i], px[i + 1], px[i + 2]);
      if (l < 0.08 || l > 0.94) continue;
      const grey = s < 0.14;
      const w = grey ? 0.4 : 0.4 + s;
      const k = grey ? 12 : Math.floor(h / 30) % 12;
      bucket[k].w += w;
      bucket[k].r += px[i] * w;
      bucket[k].g += px[i + 1] * w;
      bucket[k].b += px[i + 2] * w;
      total += w;
    }
    if (total === 0) return null;

    const avg = (k: number) => {
      const x = bucket[k];
      return rgbToHsl(x.r / x.w, x.g / x.w, x.b / x.w);
    };
    const chroma = bucket.slice(0, 12).map((x, k) => ({ k, w: x.w })).sort((a, b) => b.w - a.w);
    const useGrey = !chroma[0] || chroma[0].w < total * 0.15 || chroma[0].w < bucket[12].w;
    let h: number;
    let s: number;
    if (useGrey) {
      [h, s] = bucket[12].w > 0 ? avg(12) : [220, 0.1];
      s = Math.min(s, 0.12);
    } else {
      const p = avg(chroma[0].k);
      h = p[0];
      s = clamp(p[1], 0.32, 0.78);
    }
    const second = useGrey ? null : chroma.slice(1).find((c) => c.w >= chroma[0].w * 0.35 && hueGap(avg(c.k)[0], h) >= 40);
    const h2 = second ? avg(second.k)[0] : (h + 28) % 360;
    const s2 = second ? clamp(avg(second.k)[1], 0.3, 0.75) : s;

    return {
      from: hslHex(h, s * 0.9, 0.12),
      to: hslHex(h2, s2 * 0.85, 0.33),
      text: "#ffffff",
      soft: hslHex(h, Math.min(s, 0.35), 0.86),
      accent: useGrey ? "#e8a33d" : hslHex(h, clamp(s, 0.65, 0.95), 0.72),
    };
  } catch {
    return null;
  }
}

const COLORS = ["#1f2a44", "#7a3b2e", "#2f5d50", "#8f5d0c", "#4a3f6b", "#3b5b7a", "#6b2f45"];

/** Initial on a colour: friendly, no photos to load or moderate. */
export default function Avatar({ name, size = 52 }: { name: string; size?: number }) {
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return (
    <span
      aria-hidden
      className="inline-flex shrink-0 items-center justify-center rounded-full font-serif font-semibold text-white"
      style={{ width: size, height: size, background: COLORS[h % COLORS.length], fontSize: size * 0.42 }}
    >
      {name.trim().charAt(0).toUpperCase() || "?"}
    </span>
  );
}

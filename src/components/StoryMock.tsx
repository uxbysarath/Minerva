import { MOODS, THEMES, type MoodId, type ThemeId } from "@/lib/share";

/** A live-HTML copy of the story card Minerva renders, sized by its own width (cqw units). */
export default function StoryMock({
  cover,
  title,
  author,
  mood,
  theme,
  rating = 5,
  message,
  className = "",
  priority = false,
}: {
  cover: string;
  title: string;
  author: string;
  mood: MoodId;
  theme: ThemeId;
  rating?: number;
  message: string;
  className?: string;
  priority?: boolean;
}) {
  const t = THEMES[theme];
  return (
    <div className={`@container ${className}`}>
      <div
        className="relative flex aspect-[9/16] w-full flex-col items-center overflow-hidden"
        style={{
          borderRadius: "9cqw",
          background: `linear-gradient(180deg, ${t.from} 0%, ${t.to} 58%, ${t.from} 100%)`,
          color: t.text,
          padding: "11cqw 8cqw 8cqw",
          boxShadow: "0 40px 80px -30px rgba(31,42,68,.55), 0 0 0 1px rgba(255,255,255,.06) inset",
        }}
      >
        <div
          aria-hidden
          className="absolute inset-0"
          style={{ background: `radial-gradient(circle at 50% 38%, ${t.accent}44 0%, transparent 62%)` }}
        />
        <p
          className="relative inline-flex items-center rounded-full font-bold uppercase"
          style={{
            gap: "1.4cqw",
            padding: "1.8cqw 4cqw",
            fontSize: "2.7cqw",
            letterSpacing: "0.22em",
            border: `1px solid ${t.text}55`,
            background: `${t.text}12`,
          }}
        >
          <span className="rounded-full" style={{ width: "1.3cqw", height: "1.3cqw", background: t.accent }} />
          {MOODS[mood].chip}
        </p>

        <div className="relative flex flex-1 flex-col items-center justify-end" style={{ marginTop: "5cqw", width: "100%" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={cover}
            alt={`${title} cover`}
            width={300}
            height={450}
            loading={priority ? "eager" : "lazy"}
            referrerPolicy="no-referrer"
            className="block h-auto"
            style={{
              width: "52cqw",
              borderRadius: "0.8cqw 2cqw 2cqw 0.8cqw",
              boxShadow: "0 5cqw 8cqw rgba(0,0,0,.5), 0 1cqw 2.4cqw rgba(0,0,0,.35)",
            }}
          />
          <div
            style={{
              width: "76cqw",
              height: "2.6cqw",
              borderRadius: "0.6cqw",
              background: "linear-gradient(180deg,#d9b680,#bb9159 55%,#94693a)",
              boxShadow: "0 2cqw 3cqw rgba(0,0,0,.45), inset 0 1px 0 rgba(255,255,255,.4)",
            }}
          />
        </div>

        <div className="relative flex flex-col items-center text-center" style={{ marginTop: "6cqw", gap: "1.6cqw" }}>
          <p className="font-serif font-bold leading-tight" style={{ fontSize: "7cqw" }}>
            {title}
          </p>
          <p style={{ fontSize: "3.4cqw", color: t.soft }}>{author}</p>
          {rating > 0 && (
          <div className="flex" style={{ gap: "1cqw", marginTop: "1cqw" }} aria-label={`${rating} out of 5 stars`} role="img">
            {[1, 2, 3, 4, 5].map((n) => (
              <svg key={n} viewBox="0 0 20 20" style={{ width: "5.4cqw", height: "5.4cqw" }} aria-hidden>
                <path
                  d="M10 1.500l2.600 5.500 6 .8-4.400 4.200 1.100 6L10 15l-5.300 3 1.100-6L1.400 7.800l6-.8z"
                  fill={n <= rating ? t.accent : "none"}
                  stroke={n <= rating ? t.accent : `${t.text}66`}
                  strokeWidth="1.200"
                  strokeLinejoin="round"
                />
              </svg>
            ))}
          </div>
          )}
          <p className="font-serif italic" style={{ fontSize: "4.1cqw", marginTop: "2cqw", maxWidth: "70cqw", lineHeight: 1.3 }}>
            “{message}”
          </p>
        </div>

        <div className="relative mt-auto flex flex-col items-center" style={{ paddingTop: "5cqw", gap: "1.4cqw" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo-horizontal-dark.svg" alt="" width={168} height={45} className="h-auto" style={{ width: "22cqw" }} />
        </div>
      </div>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import {
  MOODS, MOOD_IDS, THEMES, THEME_IDS,
  type MoodId, type ThemeId,
} from "@/lib/share";

type Props = {
  id: string;
  title: string;
  note: string | null;
  hasRating: boolean;
  username: string;
  publicKey: string;
  isPublic: boolean;
  initialMood: MoodId;
  initialTheme: ThemeId;
};

const ICON = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.9,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

function MoodIcon({ id }: { id: MoodId }) {
  const p = { width: 30, height: 30, viewBox: "0 0 24 24", "aria-hidden": true, ...ICON };
  if (id === "recommend")
    return (
      <svg {...p}>
        <path d="M12 3.500l2.200 5.300 5.800.5-4.400 3.800 1.400 5.600L12 15.700 7 18.700l1.400-5.600L4 9.300l5.800-.5z" />
      </svg>
    );
  if (id === "loved")
    return (
      <svg {...p}>
        <path d="M12 20.500s-7.500-4.600-7.500-10.300A4.300 4.300 0 0 1 12 7.600a4.300 4.300 0 0 1 7.500 2.600c0 5.700-7.500 10.300-7.500 10.300z" />
      </svg>
    );
  if (id === "reading")
    return (
      <svg {...p}>
        <path d="M2.500 5.500C5 4 8.500 4.200 12 6.200c3.500-2 7-2.200 9.500-.7V19c-2.500-1.500-6-1.300-9.500.7C8.500 17.700 5 17.500 2.500 19z" />
        <path d="M12 6.200v13.500" />
      </svg>
    );
  if (id === "finished")
    return (
      <svg {...p}>
        <circle cx="12" cy="12" r="9" />
        <path d="m8 12.300 2.700 2.700L16.200 9.500" />
      </svg>
    );
  return (
    <svg {...p}>
      <path d="M6.500 3.500h11a1 1 0 0 1 1 1v16.200l-6.500-3.900-6.500 3.900V4.500a1 1 0 0 1 1-1z" />
    </svg>
  );
}

export default function ShareStudio(p: Props) {
  const [mood, setMood] = useState<MoodId>(p.initialMood);
  const [theme, setTheme] = useState<ThemeId>(p.initialTheme);
  const [message, setMessage] = useState(MOODS[p.initialMood].message);
  const [touched, setTouched] = useState(false); // once the reader writes their own line, stop overwriting it
  const [stars, setStars] = useState(p.hasRating);
  const [status, setStatus] = useState<string | null>(null);

  const query = new URLSearchParams({
    mood,
    theme,
    msg: message,
    stars: stars ? "1" : "0",
  }).toString();
  const src = `/api/story/${encodeURIComponent(p.id)}?${query}`;

  // Debounce so typing doesn't re-render a 1080x1920 image on every key.
  const [shown, setShown] = useState(src);
  const [loadedSrc, setLoadedSrc] = useState("");
  useEffect(() => {
    const t = setTimeout(() => setShown(src), 450);
    return () => clearTimeout(t);
  }, [src]);
  const loading = loadedSrc !== shown;

  function pickMood(m: MoodId) {
    setMood(m);
    if (!touched) setMessage(MOODS[m].message);
  }

  const link = () => `${window.location.origin}/u/${p.username}/b/${p.publicKey}?m=${mood}`;
  const fileName = `${p.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "book"}-minerva.png`;

  async function getFile() {
    const res = await fetch(src);
    if (!res.ok) throw new Error("Couldn't make the image. Try again.");
    return new File([await res.blob()], fileName, { type: "image/png" });
  }

  async function share() {
    setStatus("Getting your story ready…");
    try {
      const file = await getFile();
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: p.title });
        setStatus(null);
      } else {
        download(file);
        setStatus("Saved. Open Instagram and add it to your story.");
      }
    } catch (e) {
      if ((e as Error).name === "AbortError") setStatus(null);
      else setStatus((e as Error).message);
    }
  }

  function download(file: File) {
    const url = URL.createObjectURL(file);
    const a = document.createElement("a");
    a.href = url;
    a.download = file.name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }

  async function save() {
    setStatus("Saving…");
    try {
      download(await getFile());
      setStatus("Saved to your downloads ✓");
    } catch (e) {
      setStatus((e as Error).message);
    }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(link());
      setStatus("Link copied ✓");
    } catch {
      setStatus(`Copy this link: ${link()}`);
    }
  }

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,22rem)_1fr]">
      {/* The story, in a phone */}
      <div className="mx-auto w-full max-w-[20rem] lg:mx-0 lg:max-w-none">
        <div className="relative overflow-hidden rounded-[2.2rem] border-[6px] border-ink bg-ink shadow-[0_30px_60px_-20px_rgba(31,42,68,0.55)]" style={{ aspectRatio: "9 / 16" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            key={shown}
            src={shown}
            alt={`Story preview for ${p.title}`}
            onLoad={() => setLoadedSrc(shown)}
            onError={() => setLoadedSrc(shown)}
            className="h-full w-full object-cover"
          />
          {loading && (
            <div className="skeleton absolute inset-0 flex items-center justify-center !rounded-none opacity-90" role="status" aria-label="Making your story">
              <span className="rounded-full bg-ink px-4 py-2 text-sm font-semibold text-white">Making your story…</span>
            </div>
          )}
        </div>
      </div>

      {/* Controls */}
      <div className="min-w-0 space-y-9">
        <fieldset>
          <legend className="label">What’s the vibe?</legend>
          <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-5">
            {MOOD_IDS.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => pickMood(m)}
                aria-pressed={mood === m}
                className={`flex min-h-24 flex-col items-center justify-center gap-2 rounded-xl border-2 px-2 py-3 text-center transition ${
                  mood === m ? "border-ink bg-ink text-white" : "border-ink/15 bg-white hover:border-ink"
                }`}
              >
                <MoodIcon id={m} />
                <span className="text-sm font-semibold leading-tight">{MOODS[m].label}</span>
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="label">Pick a colour</legend>
          <div className="mt-2 flex flex-wrap gap-3">
            {THEME_IDS.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTheme(t)}
                aria-pressed={theme === t}
                aria-label={THEMES[t].name}
                title={THEMES[t].name}
                className={`h-14 w-14 rounded-full border-4 transition ${theme === t ? "scale-110 border-ink" : "border-white shadow"}`}
                style={{ background: `linear-gradient(135deg, ${THEMES[t].from}, ${THEMES[t].to})` }}
              />
            ))}
          </div>
          <p className="mt-2 text-base text-muted">{THEMES[theme].name}</p>
        </fieldset>

        <div>
          <label htmlFor="msg" className="label">
            Say something
          </label>
          <textarea
            id="msg"
            rows={3}
            maxLength={140}
            value={message}
            onChange={(e) => {
              setMessage(e.target.value);
              setTouched(true);
            }}
            className="field text-lg"
            placeholder="A line to go with the book"
          />
          <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {p.note && (
                <button
                  type="button"
                  className="btn-quiet !border !border-line"
                  onClick={() => {
                    setMessage(p.note!.slice(0, 140));
                    setTouched(true);
                  }}
                >
                  Use my note
                </button>
              )}
              {p.hasRating && (
                <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 text-base">
                  <input type="checkbox" checked={stars} onChange={(e) => setStars(e.target.checked)} className="h-5 w-5 accent-[#1f2a44]" />
                  Show my stars
                </label>
              )}
            </div>
            <span className="text-sm text-muted" aria-live="polite">
              {message.length}/140
            </span>
          </div>
        </div>

        <div className="space-y-3">
          <button onClick={share} className="btn w-full !py-4 !text-lg sm:w-auto sm:min-w-72">
            <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden {...ICON} strokeWidth={2}>
              <path d="M12 15V3M7.500 7.500 12 3l4.500 4.500M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7" />
            </svg>
            Share to your story
          </button>
          <div className="flex flex-wrap gap-3">
            <button onClick={save} className="btn-outline">
              Save image
            </button>
            {p.isPublic && (
              <button onClick={copy} className="btn-outline">
                Copy link
              </button>
            )}
          </div>
          {!p.isPublic && (
            <p className="text-base text-muted">
              Your profile is private, so there’s no public link. The image is still yours to share.
            </p>
          )}
          <p role="status" aria-live="polite" className="min-h-6 text-base font-medium text-ink">
            {status}
          </p>
        </div>
      </div>
    </div>
  );
}

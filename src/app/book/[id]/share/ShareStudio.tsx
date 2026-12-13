"use client";

import { useEffect, useState } from "react";
import { MOODS, MOOD_IDS, THEMES, THEME_IDS, type MoodId, type ThemeId } from "@/lib/share";

export type StudioProps = {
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

/* Official WhatsApp glyph (Simple Icons, CC0). */
const WHATSAPP = "M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z";

const stroke = { fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

function Glyph({ d }: { d: string }) {
  return (
    <svg width="30" height="30" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d={d} />
    </svg>
  );
}

function AppButton({
  label,
  onClick,
  background,
  children,
  busy,
}: {
  label: string;
  onClick: () => void;
  background: string;
  children: React.ReactNode;
  busy?: boolean;
}) {
  return (
    <button type="button" onClick={onClick} disabled={busy} className="group flex w-[4.75rem] shrink-0 cursor-pointer flex-col items-center gap-2 disabled:opacity-60">
      <span
        className="flex h-16 w-16 items-center justify-center rounded-full text-white transition group-hover:scale-105 group-active:scale-95"
        style={{ background }}
      >
        {children}
      </span>
      <span className="text-sm font-medium">{label}</span>
    </button>
  );
}

export default function ShareStudio(p: StudioProps) {
  const [mood, setMood] = useState<MoodId>(p.initialMood);
  const [theme, setTheme] = useState<ThemeId>(p.initialTheme);
  const [message, setMessage] = useState(MOODS[p.initialMood].message);
  const [touched, setTouched] = useState(false);
  const [stars, setStars] = useState(p.hasRating);
  const [editing, setEditing] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const query = new URLSearchParams({ mood, theme, msg: message, stars: stars ? "1" : "0" }).toString();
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
  const line = () => `${message ? `${message} ` : ""}${p.title}`.trim();
  const fileName = `${p.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "book"}-minerva.png`;

  async function getFile() {
    const res = await fetch(src);
    if (!res.ok) throw new Error("Couldn’t make the image. Try again.");
    return new File([await res.blob()], fileName, { type: "image/png" });
  }

  function download(file: File) {
    const url = URL.createObjectURL(file);
    const a = document.createElement("a");
    a.href = url;
    a.download = file.name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }

  /** The phone's own share sheet with the image attached (Instagram Stories, WhatsApp Status, ...). */
  async function shareImage(afterSave: string) {
    setBusy(true);
    setStatus("Getting your story ready…");
    try {
      const file = await getFile();
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: p.title });
        setStatus(null);
      } else {
        download(file);
        setStatus(afterSave);
      }
    } catch (e) {
      setStatus((e as Error).name === "AbortError" ? null : (e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(link());
      setStatus("Link copied ✓");
    } catch {
      setStatus(`Copy this link: ${link()}`);
    }
  }

  async function save() {
    setBusy(true);
    try {
      download(await getFile());
      setStatus("Saved to your downloads ✓");
    } catch (e) {
      setStatus((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const open = (url: string) => window.open(url, "_blank", "noopener,noreferrer");
  const text = () => `${line()} ${link()}`;

  return (
    <div className="text-white">
      {/* Image on top */}
      <div className="mx-auto w-full max-w-[14.5rem]">
        <div className="relative overflow-hidden rounded-[1.4rem] bg-white/10 shadow-[0_20px_50px_-20px_rgba(0,0,0,0.7)]" style={{ aspectRatio: "9 / 16" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            key={shown}
            src={shown}
            alt={`Story preview for ${p.title}`}
            width={1080}
            height={1920}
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

      {/* Colour in between */}
      <div className="mt-5 space-y-4">
        <div role="group" aria-label="Vibe" className="-mx-5 overflow-x-auto px-5 pb-1 [scrollbar-width:none]">
          <div className="mx-auto inline-flex min-w-full gap-1 rounded-full bg-white/10 p-1 sm:justify-center">
            {MOOD_IDS.map((m) => (
              <button
                key={m}
                type="button"
                aria-pressed={mood === m}
                onClick={() => pickMood(m)}
                className={`min-h-11 shrink-0 whitespace-nowrap rounded-full px-4 text-[15px] font-semibold transition ${
                  mood === m ? "bg-white text-ink" : "text-white/80 hover:text-white"
                }`}
              >
                {MOODS[m].label}
              </button>
            ))}
          </div>
        </div>

        <div role="group" aria-label="Colour and text" className="flex items-center justify-center gap-3">
          {THEME_IDS.map((t) => (
            <button
              key={t}
              type="button"
              aria-pressed={theme === t}
              aria-label={`${THEMES[t].name} colour`}
              title={THEMES[t].name}
              onClick={() => setTheme(t)}
              className={`h-9 w-9 shrink-0 rounded-full transition ${
                theme === t ? "scale-110 ring-[3px] ring-white ring-offset-2 ring-offset-ink" : "ring-1 ring-white/30 hover:ring-white/70"
              }`}
              style={{ background: `linear-gradient(135deg, ${THEMES[t].from}, ${THEMES[t].to})` }}
            />
          ))}
          <button
            type="button"
            aria-pressed={editing}
            aria-label="Edit the line on the card"
            title="Edit the line"
            onClick={() => setEditing((v) => !v)}
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition ${
              editing ? "border-white bg-white text-ink" : "border-white/35 text-white hover:border-white"
            }`}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden {...stroke}>
              <path d="M4 20h4L19 9a2.800 2.800 0 0 0-4-4L4 16v4z" />
            </svg>
          </button>
        </div>

        {editing && (
          <div className="rounded-2xl bg-white/10 p-4">
            <label htmlFor="msg" className="text-sm font-bold uppercase tracking-[0.12em] text-white/70">
              Say something
            </label>
            <textarea
              id="msg"
              rows={2}
              maxLength={140}
              value={message}
              onChange={(e) => {
                setMessage(e.target.value);
                setTouched(true);
              }}
              className="mt-2 w-full rounded-xl border border-white/25 bg-ink/60 p-3 text-lg text-white placeholder:text-white/50 focus:border-white"
              placeholder="A line to go with the book…"
            />
            <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-4">
                {p.note && (
                  <button
                    type="button"
                    className="min-h-11 text-base font-semibold underline underline-offset-4"
                    onClick={() => {
                      setMessage(p.note!.slice(0, 140));
                      setTouched(true);
                    }}
                  >
                    Use my note
                  </button>
                )}
                {p.hasRating && (
                  <label className="inline-flex min-h-11 items-center gap-2 text-base">
                    <input type="checkbox" checked={stars} onChange={(e) => setStars(e.target.checked)} className="h-5 w-5 accent-[#e8a33d]" />
                    Show my stars
                  </label>
                )}
              </div>
              <span className="text-sm text-white/70" aria-live="polite">
                {message.length}/140
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Share at the bottom */}
      <div className="mt-5 border-t border-white/15 pt-5">
        <div className="flex items-start justify-center gap-4">
          {p.isPublic && (
            <AppButton label="Copy link" background="#3b4358" onClick={copyLink}>
              <svg width="28" height="28" viewBox="0 0 24 24" aria-hidden {...stroke}>
                <path d="M10 14a4 4 0 0 0 5.700 0l3-3a4 4 0 0 0-5.700-5.700l-1 1" />
                <path d="M14 10a4 4 0 0 0-5.700 0l-3 3a4 4 0 0 0 5.700 5.700l1-1" />
              </svg>
            </AppButton>
          )}
          {p.isPublic && (
            <AppButton label="WhatsApp" background="#25D366" onClick={() => open(`https://wa.me/?text=${encodeURIComponent(text())}`)}>
              <Glyph d={WHATSAPP} />
            </AppButton>
          )}
          <AppButton label="Share image" background="#e8a33d" busy={busy} onClick={() => shareImage("Saved. Open any app and post it from your photos.")}>
            <svg width="28" height="28" viewBox="0 0 24 24" aria-hidden {...stroke} className="text-ink">
              <path d="M12 15V3M7.500 7.500 12 3l4.500 4.500M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7" />
            </svg>
          </AppButton>
          <AppButton label="Save" background="#3b4358" busy={busy} onClick={save}>
            <svg width="28" height="28" viewBox="0 0 24 24" aria-hidden {...stroke}>
              <path d="M12 4v11M7.500 10.500 12 15l4.500-4.500M5 19h14" />
            </svg>
          </AppButton>
        </div>
        <p role="status" aria-live="polite" className="mt-3 min-h-6 text-center text-base font-medium">
          {status}
        </p>
        <p className="text-center text-sm text-white/65">
          “Share image” opens your phone’s own share sheet, where you choose Instagram Stories, WhatsApp or any app.
        </p>
        {!p.isPublic && <p className="mt-1 text-center text-sm text-white/65">Your profile is private, so link sharing is off.</p>}
      </div>
    </div>
  );
}

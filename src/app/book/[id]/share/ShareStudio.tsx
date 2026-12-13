"use client";

import { useEffect, useState } from "react";
import { MOODS, MOOD_IDS, THEMES, THEME_IDS, type MoodId, type ThemeId } from "@/lib/share";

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

/* Official brand glyphs (Simple Icons, CC0), drawn white on a coloured circle. */
const WHATSAPP = "M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z";
const INSTAGRAM = "M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077";
const X_LOGO = "M14.234 10.162 22.977 0h-2.072l-7.591 8.824L7.251 0H.258l9.168 13.343L.258 24H2.33l8.016-9.318L16.749 24h6.993zm-2.837 3.299-.929-1.329L3.076 1.56h3.182l5.965 8.532.929 1.329 7.754 11.09h-3.182z";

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

export default function ShareStudio(p: Props) {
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
    <div className="mx-auto max-w-5xl overflow-hidden rounded-[2rem] bg-ink text-white shadow-[0_30px_70px_-30px_rgba(31,42,68,0.7)]">
      <div className="grid gap-8 p-5 sm:p-8 lg:grid-cols-[17rem_1fr] lg:items-center">
        {/* Preview */}
        <div className="mx-auto w-full max-w-[15rem] lg:max-w-none">
          <div className="relative overflow-hidden rounded-[1.6rem] bg-white/10 shadow-[0_20px_50px_-20px_rgba(0,0,0,0.7)]" style={{ aspectRatio: "9 / 16" }}>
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

        <div className="min-w-0 space-y-6">
          {/* Vibe: one segmented row */}
          <div role="group" aria-label="Vibe" className="-mx-1 overflow-x-auto px-1 pb-1 sm:overflow-visible">
            <div className="inline-flex gap-1 rounded-full bg-white/10 p-1 sm:flex sm:flex-wrap sm:rounded-3xl">
              {MOOD_IDS.map((m) => (
                <button
                  key={m}
                  type="button"
                  aria-pressed={mood === m}
                  onClick={() => pickMood(m)}
                  className={`min-h-11 cursor-pointer whitespace-nowrap rounded-full px-4 text-base font-semibold transition ${
                    mood === m ? "bg-white text-ink" : "text-white/80 hover:text-white"
                  }`}
                >
                  {MOODS[m].label}
                </button>
              ))}
            </div>
          </div>

          {/* Colours and the line, as round buttons */}
          <div role="group" aria-label="Colour and text" className="grid grid-cols-7 gap-2 sm:flex sm:gap-3">
            {THEME_IDS.map((t) => (
              <button
                key={t}
                type="button"
                aria-pressed={theme === t}
                aria-label={`${THEMES[t].name} colour`}
                title={THEMES[t].name}
                onClick={() => setTheme(t)}
                className={`aspect-square w-full cursor-pointer rounded-full transition sm:h-11 sm:w-11 ${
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
              className={`flex aspect-square w-full cursor-pointer items-center justify-center rounded-full border transition sm:h-11 sm:w-11 ${
                editing ? "border-white bg-white text-ink" : "border-white/35 text-white hover:border-white"
              }`}
            >
              <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden {...stroke}>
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
                placeholder="A line to go with the book"
              />
              <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-4">
                  {p.note && (
                    <button
                      type="button"
                      className="min-h-11 cursor-pointer text-base font-semibold underline underline-offset-4"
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

          {/* Where to send it */}
          <div className="border-t border-white/15 pt-5">
            <p className="sr-only">Share to</p>
            <div className="-mx-1 flex gap-3 overflow-x-auto px-1 pb-1 sm:flex-wrap sm:gap-y-5 sm:overflow-visible">
              {p.isPublic && (
                <AppButton label="Copy link" background="#3b4358" onClick={copyLink}>
                  <svg width="28" height="28" viewBox="0 0 24 24" aria-hidden {...stroke}>
                    <path d="M10 14a4 4 0 0 0 5.700 0l3-3a4 4 0 0 0-5.700-5.700l-1 1" />
                    <path d="M14 10a4 4 0 0 0-5.700 0l-3 3a4 4 0 0 0 5.700 5.700l1-1" />
                  </svg>
                </AppButton>
              )}
              <AppButton
                label="WhatsApp"
                background="#25D366"
                busy={busy}
                onClick={() => (p.isPublic ? open(`https://wa.me/?text=${encodeURIComponent(text())}`) : shareImage("Saved. Open WhatsApp and send it."))}
              >
                <Glyph d={WHATSAPP} />
              </AppButton>
              <AppButton
                label="Stories"
                background="linear-gradient(45deg,#feda75,#fa7e1e 28%,#d62976 55%,#962fbf 78%,#4f5bd5)"
                busy={busy}
                onClick={() => shareImage("Saved. Open Instagram and add it to your story.")}
              >
                <Glyph d={INSTAGRAM} />
              </AppButton>
              {p.isPublic && (
                <AppButton label="Messages" background="#34C759" onClick={() => (window.location.href = `sms:?&body=${encodeURIComponent(text())}`)}>
                  <svg width="30" height="30" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                    <path d="M12 3C6.500 3 2.500 6.500 2.500 11c0 2.300 1.100 4.300 2.900 5.700-.2 1.200-.8 2.400-1.700 3.300 1.900-.1 3.600-.8 4.800-1.700.9.200 1.600.3 2.500.3 5.500 0 9.500-3.500 9.500-8S17.500 3 12 3z" />
                  </svg>
                </AppButton>
              )}
              {p.isPublic && (
                <AppButton
                  label="X"
                  background="#000000"
                  onClick={() => open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(line())}&url=${encodeURIComponent(link())}`)}
                >
                  <Glyph d={X_LOGO} />
                </AppButton>
              )}
              <AppButton label="Save" background="#3b4358" busy={busy} onClick={save}>
                <svg width="28" height="28" viewBox="0 0 24 24" aria-hidden {...stroke}>
                  <path d="M12 4v11M7.500 10.500 12 15l4.500-4.500M5 19h14" />
                </svg>
              </AppButton>
              <AppButton label="More" background="#3b4358" busy={busy} onClick={() => shareImage("Saved to your downloads.")}>
                <svg width="28" height="28" viewBox="0 0 24 24" aria-hidden {...stroke}>
                  <circle cx="5" cy="12" r="1.200" fill="currentColor" />
                  <circle cx="12" cy="12" r="1.200" fill="currentColor" />
                  <circle cx="19" cy="12" r="1.200" fill="currentColor" />
                </svg>
              </AppButton>
            </div>
            <p role="status" aria-live="polite" className="mt-3 min-h-6 text-base font-medium">
              {status}
            </p>
            {!p.isPublic && (
              <p className="text-sm text-white/70">Your profile is private, so link sharing is off. The image is still yours to share.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

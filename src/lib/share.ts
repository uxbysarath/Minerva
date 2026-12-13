import type { Status } from "@/lib/types";

/** Shared by the share studio (browser), the story renderer and the public page. */
export type MoodId = "recommend" | "loved" | "reading" | "finished" | "want";
export type ThemeId = "midnight" | "ember" | "forest" | "dusk" | "ocean" | "paper";

export const MOODS: Record<
  MoodId,
  { label: string; chip: string; message: string; verb: string }
> = {
  recommend: { label: "Recommend", chip: "I RECOMMEND THIS", message: "You’d love this one.", verb: "recommends" },
  loved: { label: "Loved it", chip: "LOVED IT", message: "I couldn’t put it down.", verb: "loved" },
  reading: { label: "Reading now", chip: "READING NOW", message: "Deep in the pages right now.", verb: "is reading" },
  finished: { label: "Just finished", chip: "JUST FINISHED", message: "Closing the last page.", verb: "just finished" },
  want: { label: "On my list", chip: "NEXT ON MY SHELF", message: "Can’t wait to start this one.", verb: "wants to read" },
};
export const MOOD_IDS = Object.keys(MOODS) as MoodId[];

export const THEMES: Record<
  ThemeId,
  { name: string; from: string; to: string; text: string; soft: string; accent: string }
> = {
  midnight: { name: "Midnight", from: "#0b1226", to: "#25325a", text: "#ffffff", soft: "#c4cadb", accent: "#e8a33d" },
  ember: { name: "Ember", from: "#2e0a0a", to: "#9a3414", text: "#fff6ec", soft: "#f3cdb4", accent: "#ffc46b" },
  forest: { name: "Forest", from: "#08221b", to: "#25664f", text: "#f3fbf6", soft: "#bcdccd", accent: "#f2d27a" },
  dusk: { name: "Dusk", from: "#220e3a", to: "#94406f", text: "#fff4fa", soft: "#e8c4d8", accent: "#ffb3c7" },
  ocean: { name: "Ocean", from: "#04202f", to: "#1d7295", text: "#f2fbff", soft: "#b5dceb", accent: "#9fe3ff" },
  paper: { name: "Paper", from: "#f7f0e0", to: "#e6d9bd", text: "#1f2a44", soft: "#5d6378", accent: "#b26a00" },
};
export const THEME_IDS = Object.keys(THEMES) as ThemeId[];

export const isMood = (v: unknown): v is MoodId => typeof v === "string" && v in MOODS;
export const isTheme = (v: unknown): v is ThemeId => typeof v === "string" && v in THEMES;

/** A sensible starting vibe from where the book sits on the shelves. */
export function defaultMood(status: Status, rating: number | null): MoodId {
  if (status === "reading") return "reading";
  if (status === "want") return "want";
  return rating && rating >= 4 ? "loved" : "finished";
}

/** Same book, same colour every time, unless the reader picks one. */
export function defaultTheme(title: string): ThemeId {
  let h = 0;
  for (const ch of title) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return THEME_IDS[h % (THEME_IDS.length - 1)]; // never "paper" by default
}

/** The book's key inside a user's shelf: item id without the owner prefix. */
export const bookKey = (itemId: string, uid: string) => itemId.slice(uid.length + 1);

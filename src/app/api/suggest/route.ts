import Anthropic from "@anthropic-ai/sdk";
import { NextResponse } from "next/server";
import { getViewer } from "@/lib/auth";
import { db } from "@/lib/firebase/admin";
import { listItems } from "@/lib/data";
import { filterSuggestions, type Suggestion } from "@/lib/suggest";

export const maxDuration = 60;

const DAILY_LIMIT = 5;
const MODEL = "claude-haiku-5-5";

const SCHEMA = {
  type: "object",
  properties: {
    suggestions: {
      type: "array",
      items: {
        type: "object",
        properties: {
          title: { type: "string" },
          author: { type: "string" },
          why: { type: "string" },
        },
        required: ["title", "author", "why"],
        additionalProperties: false,
      },
    },
  },
  required: ["suggestions"],
  additionalProperties: false,
} as const;

const todayKey = () => new Date().toISOString().slice(0, 10);

/** Atomically count one suggestion for today. False when over the limit. */
async function consumeSuggestion(uid: string) {
  const ref = db().doc(`suggestionUsage/${uid}_${todayKey()}`);
  return db().runTransaction(async (tx) => {
    const used = ((await tx.get(ref)).data()?.count as number | undefined) ?? 0;
    if (used >= DAILY_LIMIT) return false;
    tx.set(ref, { user_id: uid, count: used + 1 });
    return true;
  });
}

export async function POST() {
  const viewer = await getViewer();
  if (!viewer?.profile)
    return NextResponse.json({ error: "Please sign in." }, { status: 401 });
  const { uid } = viewer.user;

  const items = await listItems(uid);
  const read = items.filter((i) => i.status === "read");
  if (read.length === 0)
    return NextResponse.json(
      { error: "Finish and rate a few books first, then I can suggest more." },
      { status: 400 },
    );

  // Own key: no limit. Otherwise use the server key, limited per user per day.
  const secret = await db().doc(`userSecrets/${uid}`).get();
  const userKey = (secret.data()?.anthropic_api_key as string | undefined) || null;
  const apiKey = userKey ?? process.env.ANTHROPIC_API_KEY;
  if (!apiKey)
    return NextResponse.json(
      { error: "Suggestions aren't set up on this server. Add your own API key in Settings." },
      { status: 503 },
    );
  if (!userKey && !(await consumeSuggestion(uid)))
    return NextResponse.json(
      { error: `You've used your ${DAILY_LIMIT} suggestions for today. Add your own API key in Settings for more.` },
      { status: 429 },
    );

  const readList = read
    .sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0))
    .slice(0, 80)
    .map((i) => `- ${i.book.title} by ${i.book.authors.join(", ") || "unknown"}${i.rating ? ` (${i.rating}/5)` : " (unrated)"}`)
    .join("\n");
  const shelvedList = items
    .map((i) => i.book.title)
    .slice(0, 300)
    .join("; ");

  try {
    const client = new Anthropic({ apiKey });
    const res = await client.messages.create({
      model: MODEL,
      max_tokens: 2000,
      output_config: { effort: "low", format: { type: "json_schema", schema: SCHEMA } },
      system:
        "You recommend books. Given a reader's finished books and ratings, suggest 8 real, published books they are likely to enjoy. Weight higher ratings more. Never suggest a book from the 'already on shelves' list. For each, give one short sentence (max 25 words) on why it fits this reader.",
      messages: [
        {
          role: "user",
          content: `Books I've read:\n${readList}\n\nAlready on my shelves (do not suggest):\n${shelvedList}`,
        },
      ],
    });
    if (res.stop_reason === "refusal")
      return NextResponse.json({ error: "No suggestions this time. Please try again later." }, { status: 502 });
    const text = res.content.find((b) => b.type === "text");
    const parsed = JSON.parse(text && "text" in text ? text.text : "{}") as { suggestions?: Suggestion[] };
    const suggestions = filterSuggestions(
      parsed.suggestions ?? [],
      items.map((i) => i.book),
    );
    return NextResponse.json({ suggestions });
  } catch (e) {
    if (e instanceof Anthropic.AuthenticationError)
      return NextResponse.json(
        { error: userKey ? "Your API key was rejected. Check it in Settings." : "Suggestions are unavailable right now." },
        { status: 502 },
      );
    if (e instanceof Anthropic.RateLimitError)
      return NextResponse.json({ error: "The suggestion service is busy. Try again in a minute." }, { status: 503 });
    return NextResponse.json({ error: "Couldn't get suggestions. Please try again." }, { status: 502 });
  }
}

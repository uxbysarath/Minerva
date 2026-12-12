import Link from "next/link";
import { notFound } from "next/navigation";
import { requireProfile } from "@/lib/auth";
import Header from "@/components/Header";
import Cover from "@/components/Cover";
import StarInput from "@/components/StarInput";
import { moveShelf, removeItem, saveItem } from "@/app/actions";
import { STATUSES, STATUS_LABEL, type ShelfItem } from "@/lib/types";

export const metadata = { title: "Book" };

export default async function BookPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  const { id } = await params;
  const { saved } = await searchParams;
  const { supabase, user, profile } = await requireProfile();
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const { data } = await supabase
    .from("shelf_items")
    .select("id, status, rating, note, started_at, finished_at, created_at, books(*)")
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle();
  if (!data) notFound();
  const item = data as unknown as ShelfItem;
  const b = item.books;

  return (
    <>
      <Header signedIn username={profile.username} />
      <main className="mx-auto max-w-2xl px-5 pb-20">
        <Link href={`/?shelf=${item.status}`} className="btn-quiet -ml-3">
          ← Back to shelves
        </Link>

        <div className="mt-4 flex gap-5">
          <Cover url={b.cover_url} title={b.title} className="w-28 shrink-0 sm:w-36" priority />
          <div className="min-w-0">
            <h1 className="font-serif text-2xl leading-tight sm:text-3xl">{b.title}</h1>
            <p className="mt-1 text-muted">{b.authors.join(", ")}</p>
            <p className="mt-2 text-xs text-muted">
              {[b.published_year, b.page_count ? `${b.page_count} pages` : null]
                .filter(Boolean)
                .join(" · ")}
            </p>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-3 gap-1 rounded-full bg-card p-1" role="group" aria-label="Move to shelf">
          {STATUSES.map((s) => (
            <form key={s} action={moveShelf.bind(null, item.id, s)}>
              <button
                disabled={s === item.status}
                className={`w-full rounded-full px-2 py-2 text-sm transition ${
                  s === item.status
                    ? "bg-ink font-medium text-paper"
                    : "text-muted hover:bg-white hover:text-ink"
                }`}
              >
                {STATUS_LABEL[s]}
              </button>
            </form>
          ))}
        </div>

        <form action={saveItem.bind(null, item.id)} className="mt-8 space-y-6">
          <input type="hidden" name="status" value={item.status} />
          <div>
            <span className="label">Your rating</span>
            <StarInput name="rating" initial={item.rating} />
            {item.status === "read" && !item.rating && (
              <p className="mt-1 text-xs text-accent-ink">You finished it. How was it?</p>
            )}
          </div>
          <div>
            <label className="label" htmlFor="note">
              Note
            </label>
            <textarea
              id="note"
              name="note"
              rows={4}
              maxLength={2000}
              defaultValue={item.note ?? ""}
              placeholder="A line or two to remember it by"
              className="field resize-y"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label" htmlFor="started_at">
                Started
              </label>
              <input id="started_at" type="date" name="started_at" defaultValue={item.started_at ?? ""} className="field" />
            </div>
            <div>
              <label className="label" htmlFor="finished_at">
                Finished
              </label>
              <input id="finished_at" type="date" name="finished_at" defaultValue={item.finished_at ?? ""} className="field" />
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button className="btn !px-6">Save</button>
            {saved && <span className="text-sm text-accent-ink">Saved ✓</span>}
          </div>
        </form>

        <form action={removeItem.bind(null, item.id)} className="mt-12 border-t border-line pt-6">
          <button className="text-sm text-muted underline underline-offset-2 hover:text-red-700">
            Remove from all shelves
          </button>
        </form>
      </main>
    </>
  );
}

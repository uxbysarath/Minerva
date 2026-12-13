import Link from "next/link";
import BookLinks from "@/components/BookLinks";
import { notFound } from "next/navigation";
import { requireProfile } from "@/lib/auth";
import Header from "@/components/Header";
import Cover from "@/components/Cover";
import StarInput from "@/components/StarInput";
import StatusIcon, { STATUS_COLOR } from "@/components/StatusIcon";
import { moveShelf, removeItem, saveItem } from "@/app/actions";
import { getItem } from "@/lib/data";
import { STATUSES, STATUS_LABEL } from "@/lib/types";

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
  const { user, profile } = await requireProfile();
  if (!/^[A-Za-z0-9_-]{1,300}$/.test(id)) notFound();
  const item = await getItem(user.uid, id);
  if (!item) notFound();
  const b = item.book;

  return (
    <>
      <Header signedIn username={profile.username} />
      <main className="mx-auto max-w-6xl px-5 pb-20 pt-3 [&>*]:max-w-2xl">
        <Link href={`/?shelf=${item.status}`} className="btn-quiet -ml-3">
          ← Back to shelves
        </Link>

        <div className="mt-6 flex items-start gap-6 sm:gap-8">
          <Cover url={b.cover_url} title={b.title} natural className="book-open w-32 shrink-0 sm:w-48" priority />
          <div className="min-w-0">
            <h1 className="font-serif text-2xl leading-tight sm:text-3xl">{b.title}</h1>
            <p className="mt-1 text-muted">{b.authors.join(", ")}</p>
            <p className="mt-2 text-xs text-muted">
              {[b.published_year, b.page_count ? `${b.page_count} pages` : null]
                .filter(Boolean)
                .join(" · ")}
            </p>
            <Link href={`/book/${item.id}/share`} className="btn mt-4">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M12 15V3M7.500 7.500 12 3l4.500 4.500M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7" />
              </svg>
              Share
            </Link>
          </div>
        </div>

        <div
          className="mt-8 grid grid-cols-3 overflow-hidden rounded-xl border border-line bg-white/70"
          role="group"
          aria-label="Move to shelf"
        >
          {STATUSES.map((s, n) => {
            const active = s === item.status;
            return (
              <form key={s} action={moveShelf.bind(null, item.id, s)} className={n > 0 ? "border-l border-line" : ""}>
                <button
                  disabled={active}
                  title={STATUS_LABEL[s]}
                  aria-current={active ? "true" : undefined}
                  className={`flex w-full flex-col items-center gap-2 px-2 py-5 transition ${
                    active
                      ? "!cursor-default bg-card"
                      : "text-muted hover:bg-card hover:text-ink"
                  }`}
                >
                  <StatusIcon
                    status={s}
                    size={34}
                    filled={active}
                    color={active ? STATUS_COLOR[s] : undefined}
                  />
                  <span className={`text-sm ${active ? "font-semibold text-ink" : ""}`}>
                    {STATUS_LABEL[s]}
                  </span>
                </button>
              </form>
            );
          })}
        </div>

        <div className="mt-10">
          <BookLinks book={b} />
        </div>

        <form action={saveItem.bind(null, item.id)} className="mt-10 space-y-6">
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

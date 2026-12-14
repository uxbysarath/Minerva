import Link from "next/link";
import BookLinks from "@/components/BookLinks";
import Cover from "@/components/Cover";
import Stars from "@/components/Stars";
import StarInput from "@/components/StarInput";
import StatusIcon from "@/components/StatusIcon";
import ShareSheet from "@/components/ShareSheet";
import CoverPicker from "@/components/CoverPicker";
import type { StudioProps } from "@/app/book/[id]/share/ShareStudio";
import { moveShelf, removeItem, saveItem } from "@/app/actions";
import { hires } from "@/lib/coverUrl";
import { STATUSES, STATUS_LABEL, type ShelfItem } from "@/lib/types";

/** Your copy of a book: where it sits, your rating and note, then where to find it. */
export default function BookDetail({ item, saved, share }: { item: ShelfItem; saved?: boolean; share: StudioProps }) {
  const b = item.book;
  const wash = b.cover_url ? hires(b.cover_url) : null;
  const meta = [b.published_year, b.page_count ? `${b.page_count} pages` : null].filter(Boolean).join(" · ");

  return (
    <main className="pb-28">
      <section className="relative overflow-hidden">
        {wash && (
          <div aria-hidden className="pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,#000_50%,transparent_100%)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={wash} alt="" referrerPolicy="no-referrer" className="h-full w-full scale-125 object-cover opacity-40 blur-3xl" />
          </div>
        )}
        <div className="relative mx-auto max-w-5xl px-5 pb-12 pt-4 sm:pb-16">
          <Link href={`/?shelf=${item.status}`} className="btn-quiet -ml-3 bg-white/60 backdrop-blur">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="m15 5-7 7 7 7" />
            </svg>
            Shelves
          </Link>
          <div className="mt-6 grid items-center gap-8 sm:grid-cols-[minmax(0,16rem)_1fr] sm:gap-12">
            <Cover url={b.cover_url} isbn={b.isbn} title={b.title} natural priority className="book-open mx-auto w-44 sm:w-full" />
            <div className="min-w-0 text-center sm:text-left">
              <h1 className="t-display break-words text-[2.2rem] sm:text-5xl">{b.title}</h1>
              <p className="mt-3 text-xl text-ink/70">{b.authors.join(", ")}</p>
              {meta && <p className="mt-1 text-base text-muted">{meta}</p>}
              {item.rating ? (
                <div className="mt-4 flex justify-center sm:justify-start">
                  <Stars value={item.rating} size={24} />
                </div>
              ) : null}
              <div className="flex flex-wrap items-center justify-center gap-x-3 sm:justify-start">
                <ShareSheet {...share} />
                <CoverPicker id={item.id} title={b.title} current={b.cover_url} />
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-3xl space-y-14 px-5">
        <div role="group" aria-label="Move to shelf" className="grid grid-cols-3 gap-2.5">
          {STATUSES.map((s) => {
            const active = s === item.status;
            return (
              <form key={s} action={moveShelf.bind(null, item.id, s)}>
                <button
                  aria-pressed={active}
                  className={`flex min-h-[5.25rem] w-full flex-col items-center justify-center gap-1.5 rounded-3xl px-2 py-3 text-[15px] font-semibold transition active:scale-[0.97] ${
                    active ? "bg-ink text-white" : "bg-card text-ink/80 hover:bg-[#d3dff2] hover:text-ink"
                  }`}
                >
                  <StatusIcon status={s} size={28} filled={active} />
                  {STATUS_LABEL[s]}
                </button>
              </form>
            );
          })}
        </div>

        <form action={saveItem.bind(null, item.id)} className="space-y-6 rounded-[2rem] border border-line bg-white p-5 sm:p-8">
          <h2 className="t-display text-3xl">Your take</h2>
          <input type="hidden" name="status" value={item.status} />
          <div>
            <span className="label">Rating</span>
            <StarInput name="rating" initial={item.rating} />
            {item.status === "read" && !item.rating && (
              <p className="mt-1 text-sm text-accent-ink">You finished it. How was it?</p>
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
              placeholder="A line or two to remember it by…"
              className="field resize-y"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label" htmlFor="started_at">
                Started
              </label>
              <input id="started_at" type="date" name="started_at" autoComplete="off" defaultValue={item.started_at ?? ""} className="field" />
            </div>
            <div>
              <label className="label" htmlFor="finished_at">
                Finished
              </label>
              <input id="finished_at" type="date" name="finished_at" autoComplete="off" defaultValue={item.finished_at ?? ""} className="field" />
            </div>
          </div>
          <div className="flex items-center gap-4">
            <button className="btn !px-8">Save</button>
            <span role="status" aria-live="polite" className="text-base font-medium text-accent-ink">
              {saved ? "Saved ✓" : ""}
            </span>
          </div>
        </form>

        <BookLinks book={b} />

        <form action={removeItem.bind(null, item.id)} className="border-t border-line pt-6">
          <button className="min-h-11 text-base text-muted underline underline-offset-4 hover:text-red-700">Remove from all shelves</button>
        </form>
      </div>
    </main>
  );
}

import Link from "next/link";
import { connection } from "next/server";
import { getViewer, requireProfile } from "@/lib/auth";
import { isConfigured } from "@/lib/firebase/admin";
import { listItems } from "@/lib/data";
import Header from "@/components/Header";
import Shelves from "./Shelves";
import { STATUSES, type ShelfItem, type Status } from "@/lib/types";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ shelf?: string; view?: string }>;
}) {
  await connection(); // always render per request: the page depends on the session
  if (!isConfigured()) return <Landing />;
  const viewer = await getViewer();
  if (!viewer) return <Landing />;
  const { user, profile } = await requireProfile();
  const sp = await searchParams;

  const items: ShelfItem[] = await listItems(user.uid);
  const counts = { want: 0, reading: 0, read: 0 } as Record<Status, number>;
  items.forEach((i) => counts[i.status]++);

  const requested = STATUSES.find((s) => s === sp.shelf);
  const shelf: Status = requested ?? (counts.reading ? "reading" : counts.want ? "want" : "read");
  const view = sp.view === "list" ? "list" : "grid";

  return (
    <>
      <Header signedIn username={profile.username} />
      <main className="mx-auto max-w-6xl px-5 pb-24">
        <Shelves showSuggest={items.length > 0 && counts.read > 0} items={items} initialShelf={shelf} initialView={view} />
      </main>
    </>
  );
}

function Landing() {
  return (
    <>
      <Header signedIn={false} />
      <main className="mx-auto flex max-w-2xl flex-col items-center px-5 pb-24 pt-14 text-center sm:pt-24">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/icon.svg" alt="" width={112} height={112} />
        <h1 className="mt-8 font-serif text-[2rem] leading-tight sm:text-5xl">
          Keep track of the books <br className="hidden sm:block" />
          that keep you company.
        </h1>
        <p className="mt-5 max-w-md text-base leading-relaxed text-muted">
          Minerva is a quiet place for three shelves: what you want to read, what you&apos;re
          reading, and what you&apos;ve read. Rate what you finish. Share one clean page.
        </p>
        <Link href="/login" className="btn mt-8 !px-6 !py-3 text-base">
          Start your shelves
        </Link>
        <ul className="mt-16 grid w-full gap-6 text-left sm:grid-cols-3">
          {[
            ["Add in seconds", "Search, tap, done. Covers and details are saved for you."],
            ["One public page", "Share your shelves with a single link. Or keep them private."],
            ["Bring your history", "Import your Goodreads export in one step."],
          ].map(([t, d]) => (
            <li key={t}>
              <h2 className="font-serif text-lg">{t}</h2>
              <p className="mt-1 text-sm leading-relaxed text-muted">{d}</p>
            </li>
          ))}
        </ul>
        <p className="mt-16 text-xs text-muted">
          Open source ·{" "}
          <a className="underline underline-offset-2" href="https://github.com/uxbysarath/Minerva">
            GitHub
          </a>
        </p>
      </main>
    </>
  );
}

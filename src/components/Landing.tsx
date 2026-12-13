import Link from "next/link";
import Header from "@/components/Header";
import StoryMock from "@/components/StoryMock";
import StatusIcon, { STATUS_COLOR } from "@/components/StatusIcon";
import { MOODS, MOOD_IDS } from "@/lib/share";
import type { Status } from "@/lib/types";

const cov = (isbn: string) => `https://covers.openlibrary.org/b/isbn/${isbn}-L.jpg`;

const BOOKS = {
  dune: { t: "Dune", a: "Frank Herbert", c: cov("9780441172719") },
  leguin: { t: "The Left Hand of Darkness", a: "Ursula K. Le Guin", c: cov("9780441478125") },
  austen: { t: "Pride and Prejudice", a: "Jane Austen", c: cov("9780141439518") },
  piranesi: { t: "Piranesi", a: "Susanna Clarke", c: cov("9781635575637") },
  klara: { t: "Klara and the Sun", a: "Kazuo Ishiguro", c: cov("9780593318171") },
  remains: { t: "The Remains of the Day", a: "Kazuo Ishiguro", c: cov("9780679731726") },
  beloved: { t: "Beloved", a: "Toni Morrison", c: cov("9781400033416") },
  habits: { t: "Atomic Habits", a: "James Clear", c: cov("9780735211292") },
};

const SHELVES: { status: Status; label: string; line: string; books: (keyof typeof BOOKS)[] }[] = [
  { status: "want", label: "Want to read", line: "Save a book in one tap.", books: ["piranesi", "klara", "beloved"] },
  { status: "reading", label: "Reading", line: "What is on your nightstand.", books: ["dune", "remains", "habits"] },
  { status: "read", label: "Read", line: "Rate it. Keep it.", books: ["leguin", "austen", "klara"] },
];

const Plank = ({ className = "" }: { className?: string }) => <div className={`ledge !mx-0 ${className}`} />;

export default function Landing() {
  return (
    <>
      <Header signedIn={false} />
      <main>
        {/* 1 · Hero */}
        <section className="mx-auto grid min-h-[calc(100svh-4rem)] max-w-6xl items-center gap-12 px-5 py-14 lg:grid-cols-[1.1fr_0.9fr] lg:py-10">
          <div>
            <h1 className="rise font-serif text-[2.75rem] leading-[1.04] sm:text-6xl lg:text-7xl" style={{ ["--d" as string]: "0ms" }}>
              A reading list
              <br />
              worth sharing.
            </h1>
            <p className="rise mt-6 max-w-lg text-lg leading-relaxed text-muted sm:text-xl" style={{ ["--d" as string]: "120ms" }}>
              Save the books you want to read, keep track of what you are reading, and turn any book into a story for
              Instagram, WhatsApp or anywhere else.
            </p>
            <div className="rise mt-9 flex flex-wrap gap-3" style={{ ["--d" as string]: "240ms" }}>
              <Link href="/login" className="btn !px-7 !py-3.5 !text-lg">
                Start your shelf
              </Link>
              <a href="#share" className="btn-outline !px-6 !py-3.5 !text-lg">
                See a story
              </a>
            </div>
          </div>
          <div className="rise flex justify-center lg:justify-end" style={{ ["--d" as string]: "200ms" }}>
            <StoryMock
              className="w-[16.5rem] sm:w-[19rem] lg:w-[21rem]"
              cover={BOOKS.leguin.c}
              title={BOOKS.leguin.t}
              author={BOOKS.leguin.a}
              mood="loved"
              theme="midnight"
              message="I couldn’t put it down."
              priority
            />
          </div>
        </section>

        {/* 2 · Shelves */}
        <section className="border-t border-line bg-card/50">
          <div className="mx-auto max-w-6xl px-5 py-20 sm:py-28">
            <h2 className="font-serif text-4xl sm:text-5xl">Three shelves. That is all.</h2>
            <div className="mt-14 grid gap-12 md:grid-cols-3 md:gap-8">
              {SHELVES.map((s) => (
                <div key={s.status} className="group">
                  <div className="flex items-center gap-3">
                    <StatusIcon status={s.status} size={30} color={STATUS_COLOR[s.status]} />
                    <h3 className="font-serif text-2xl">{s.label}</h3>
                  </div>
                  <p className="mt-1 text-lg text-muted">{s.line}</p>
                  <div className="mt-8">
                    <ul className="grid grid-cols-3 items-end gap-3">
                      {s.books.map((k) => (
                        <li key={k} className="lift flex aspect-[2/3] items-end">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={BOOKS[k].c}
                            alt={`${BOOKS[k].t} cover`}
                            width={200}
                            height={300}
                            loading="lazy"
                            referrerPolicy="no-referrer"
                            className="book block h-auto max-h-full w-full"
                          />
                        </li>
                      ))}
                    </ul>
                    <Plank />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 3 · Share */}
        <section id="share" className="bg-ink text-white">
          <div className="mx-auto grid max-w-6xl items-center gap-14 px-5 py-20 sm:py-28 lg:grid-cols-[0.8fr_1.2fr]">
            <div>
              <h2 className="font-serif text-4xl sm:text-5xl">Share it like a story.</h2>
              <p className="mt-5 max-w-md text-lg leading-relaxed text-white/80">
                Pick a vibe, a colour and a line. Minerva draws the card, you post it.
              </p>
              <ul className="mt-8 flex flex-wrap gap-2.5" aria-label="Vibes">
                {MOOD_IDS.map((m) => (
                  <li key={m} className="rounded-full border border-white/25 px-4 py-2 text-base font-semibold text-white/90">
                    {MOODS[m].label}
                  </li>
                ))}
              </ul>
            </div>
            <div className="grid grid-cols-3 items-end gap-3 sm:gap-6">
              <StoryMock className="lift" cover={BOOKS.dune.c} title={BOOKS.dune.t} author={BOOKS.dune.a} mood="recommend" theme="ember" message="You’d love this one." />
              <StoryMock className="lift" cover={BOOKS.piranesi.c} title={BOOKS.piranesi.t} author={BOOKS.piranesi.a} mood="reading" theme="ocean" rating={0} message="Deep in the pages right now." />
              <StoryMock className="lift" cover={BOOKS.remains.c} title={BOOKS.remains.t} author={BOOKS.remains.a} mood="finished" theme="forest" rating={4} message="Closing the last page." />
            </div>
          </div>
        </section>

        {/* 4 · Close */}
        <section className="mx-auto max-w-6xl px-5 py-24 text-center sm:py-32">
          <h2 className="font-serif text-4xl sm:text-6xl">Keep your own shelf.</h2>
          <p className="mx-auto mt-5 max-w-md text-lg text-muted">Free, open source, and yours to share.</p>
          <Link href="/login" className="btn mt-9 !px-8 !py-3.5 !text-lg">
            Start your shelf
          </Link>
          <p className="mt-16 text-sm text-muted">
            Open source on{" "}
            <a className="underline underline-offset-2" href="https://github.com/uxbysarath/Minerva">
              GitHub
            </a>
          </p>
        </section>
      </main>
    </>
  );
}

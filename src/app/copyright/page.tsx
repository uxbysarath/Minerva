import Link from "next/link";

export const metadata = { title: "Copyright and takedown" };

const ISSUES = "https://github.com/uxbysarath/Minerva/issues";

export default function CopyrightPage() {
  const email = (process.env.CONTACT_EMAIL ?? "").trim();
  return (
    <main className="mx-auto max-w-2xl space-y-8 px-5 pb-28 pt-10">
      <h1 className="t-display text-[2.4rem] sm:text-5xl">Copyright and takedown</h1>
      <section className="space-y-3 text-lg leading-relaxed">
        <p>
          Minerva shows book covers so you can recognise your books. Covers belong to their publishers and artists. They are
          loaded from public book catalogues such as Open Library, Google Books and Hardcover, and some of those images are
          uploaded by readers.
        </p>
        <p>
          If you own a cover or other work shown here and want it taken down, tell us. We will remove it within a few days of
          your request.
        </p>
      </section>
      <section className="space-y-3">
        <h2 className="t-display text-2xl">How to ask</h2>
        <p className="text-lg leading-relaxed">Send us these details:</p>
        <ul className="list-disc space-y-1.5 pl-6 text-lg">
          <li>The page where you saw the cover (its web address).</li>
          <li>The book it belongs to.</li>
          <li>That you own the work, or act for the owner.</li>
          <li>How to reach you.</li>
        </ul>
        <p className="text-lg leading-relaxed">
          {email ? (
            <>
              Email <a className="font-semibold underline underline-offset-4" href={`mailto:${email}`}>{email}</a>, or
              open an issue on{" "}
            </>
          ) : (
            <>Open an issue on </>
          )}
          <a className="font-semibold underline underline-offset-4" href={ISSUES} rel="noopener noreferrer" target="_blank">
            our GitHub page
          </a>
          .
        </p>
      </section>
      <Link href="/" className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4">
        Back to Minerva
      </Link>
    </main>
  );
}

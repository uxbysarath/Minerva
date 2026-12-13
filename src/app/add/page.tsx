import { requireProfile } from "@/lib/auth";
import AddSearch from "./AddSearch";

export const metadata = { title: "Add a book" };

export default async function AddPage() {
  await requireProfile();
  return (
    <>
      <main className="mx-auto max-w-6xl px-5 pb-20 pt-10 sm:pt-14">
        <h1 className="t-display text-[2.6rem] sm:text-6xl">What did you read?</h1>
        <p className="mt-3 text-lg text-muted">Search any book and put it on a shelf in one tap.</p>
        <AddSearch />
      </main>
    </>
  );
}

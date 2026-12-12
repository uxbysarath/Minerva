import { requireProfile } from "@/lib/auth";
import Header from "@/components/Header";
import AddSearch from "./AddSearch";

export const metadata = { title: "Add a book" };

export default async function AddPage() {
  const { profile } = await requireProfile();
  return (
    <>
      <Header signedIn username={profile.username} />
      <main className="mx-auto max-w-6xl px-5 pb-20 pt-10 sm:pt-14">
        <h1 className="font-serif text-3xl sm:text-5xl">What did you read?</h1>
        <p className="mt-2 text-muted">Search any book and put it on a shelf in one tap.</p>
        <AddSearch />
      </main>
    </>
  );
}

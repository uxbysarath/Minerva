import { requireProfile } from "@/lib/auth";
import Header from "@/components/Header";
import AddSearch from "./AddSearch";

export const metadata = { title: "Add a book" };

export default async function AddPage() {
  const { profile } = await requireProfile();
  return (
    <>
      <Header signedIn username={profile.username} />
      <main className="mx-auto max-w-2xl px-5 pb-16 pt-4">
        <h1 className="font-serif text-3xl">Add a book</h1>
        <AddSearch />
      </main>
    </>
  );
}

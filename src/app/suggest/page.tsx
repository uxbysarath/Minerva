import { requireProfile } from "@/lib/auth";
import Header from "@/components/Header";
import SuggestPanel from "./SuggestPanel";

export const metadata = { title: "Suggest books" };

export default async function SuggestPage() {
  const { profile } = await requireProfile();
  return (
    <>
      <Header signedIn username={profile.username} />
      <main className="mx-auto max-w-6xl px-5 pb-20 pt-4 [&>*]:max-w-2xl">
        <h1 className="font-serif text-3xl">Suggest books</h1>
        <p className="mt-1 text-sm text-muted">
          Five ideas based on what you&apos;ve read and rated. Nothing is saved unless you add it.
        </p>
        <SuggestPanel />
      </main>
    </>
  );
}

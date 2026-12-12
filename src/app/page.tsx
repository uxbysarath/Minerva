import { getViewer } from "@/lib/auth";
import Header from "@/components/Header";

export default async function Home() {
  const viewer = await getViewer();
  return (
    <>
      <Header signedIn={!!viewer} username={viewer?.profile?.username} />
      <main className="mx-auto max-w-4xl px-5 py-10">
        <h1 className="font-serif text-4xl">Minerva</h1>
      </main>
    </>
  );
}

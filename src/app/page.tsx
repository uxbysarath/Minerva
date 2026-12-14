import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getViewer, requireProfile } from "@/lib/auth";
import { isConfigured } from "@/lib/firebase/admin";
import { listItems } from "@/lib/data";
import Landing from "@/components/Landing";
import Shelves from "./Shelves";
import { PENDING_ADD_COOKIE } from "@/lib/shelfWrite";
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
  const { user } = await requireProfile();
  if ((await cookies()).has(PENDING_ADD_COOKIE)) redirect("/api/claim"); // a book picked before signing in
  const sp = await searchParams;

  const items: ShelfItem[] = await listItems(user.uid);
  const counts = { want: 0, reading: 0, read: 0 } as Record<Status, number>;
  items.forEach((i) => counts[i.status]++);

  const requested = STATUSES.find((s) => s === sp.shelf);
  const shelf: Status = requested ?? (counts.reading ? "reading" : counts.want ? "want" : "read");
  const view = sp.view === "list" ? "list" : "grid";

  return (
    <>
      <main className="mx-auto max-w-6xl px-5 pb-24">
        <Shelves items={items} initialShelf={shelf} initialView={view} />
      </main>
    </>
  );
}

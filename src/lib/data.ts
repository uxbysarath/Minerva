import "server-only";
import { db } from "@/lib/firebase/admin";
import type { ShelfItem } from "@/lib/types";

type Doc = Omit<ShelfItem, "id"> & { user_id: string };

export async function listItems(uid: string): Promise<ShelfItem[]> {
  const snap = await db().collection("shelfItems").where("user_id", "==", uid).get();
  return snap.docs.map((d) => {
    const { user_id, ...rest } = d.data() as Doc; // eslint-disable-line @typescript-eslint/no-unused-vars
    return { id: d.id, ...rest };
  });
}

export async function getItem(uid: string, id: string): Promise<ShelfItem | null> {
  const snap = await db().doc(`shelfItems/${id}`).get();
  if (!snap.exists) return null;
  const { user_id, ...rest } = snap.data() as Doc;
  if (user_id !== uid) return null;
  return { id: snap.id, ...rest };
}

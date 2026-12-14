"use client";

import { useRouter } from "next/navigation";
import { addSharedBook } from "@/app/actions";

const PLUS = (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden>
    <path d="M12 5v14M5 12h14" />
  </svg>
);
const CLS =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-accent px-7 text-base font-bold text-ink transition hover:brightness-110 active:scale-[0.98]";

/**
 * "Add to my list" on a friend's book. Signed in: one tap. Signed out: remember the book, sign in,
 * and it is waiting on the new shelf.
 */
export default function AddToList({ username, bookKey, signedIn }: { username: string; bookKey: string; signedIn: boolean }) {
  const router = useRouter();
  if (signedIn) {
    return (
      <form action={addSharedBook.bind(null, username, bookKey)}>
        <button className={CLS}>
          {PLUS}
          Add to my list
        </button>
      </form>
    );
  }
  return (
    <button
      type="button"
      className={CLS}
      onClick={() => {
        document.cookie = `minerva_add=${encodeURIComponent(`${username}/${bookKey}`)}; path=/; max-age=3600; samesite=lax`;
        router.push("/login");
      }}
    >
      {PLUS}
      Add to my list
    </button>
  );
}

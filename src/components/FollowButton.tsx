"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

async function toggle(username: string, follow: boolean) {
  const res = await fetch("/api/follow", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ username, follow }),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error ?? "Something went wrong.");
}

/** Follow / Following toggle with a known starting state (lists, search results). */
export function FollowButton({
  username,
  initialFollowing,
}: {
  username: string;
  initialFollowing: boolean;
}) {
  const [following, setFollowing] = useState(initialFollowing);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function click() {
    setBusy(true);
    setError(null);
    try {
      await toggle(username, !following);
      setFollowing(!following);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col items-start gap-1">
      <button
        onClick={click}
        disabled={busy}
        aria-pressed={following}
        className={following ? "btn-outline min-w-36" : "btn min-w-36"}
      >
        {following ? (
          <>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="m5 12.500 4.500 4.500L19 7.500" />
            </svg>
            Following
          </>
        ) : (
          <>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden>
              <path d="M12 5v14M5 12h14" />
            </svg>
            Follow
          </>
        )}
      </button>
      {error && (
        <p role="alert" className="text-sm font-medium text-red-800">
          {error}
        </p>
      )}
    </div>
  );
}

/** For a public profile page: looks up who is viewing, then shows the right thing. */
export function ProfileFollow({ username }: { username: string }) {
  const [state, setState] = useState<
    | { kind: "loading" }
    | { kind: "signed-out" }
    | { kind: "hidden" }
    | { kind: "ready"; following: boolean }
  >({ kind: "loading" });

  useEffect(() => {
    let alive = true;
    fetch(`/api/follow?username=${encodeURIComponent(username)}`)
      .then((r) => r.json())
      .then((j) => {
        if (!alive) return;
        if (!j.signedIn) setState({ kind: "signed-out" });
        else if (!j.available || j.self) setState({ kind: "hidden" });
        else setState({ kind: "ready", following: j.following });
      })
      .catch(() => alive && setState({ kind: "hidden" }));
    return () => {
      alive = false;
    };
  }, [username]);

  if (state.kind === "loading" || state.kind === "hidden") return <div className="h-12" aria-hidden />;
  if (state.kind === "signed-out")
    return (
      <Link href="/login" className="btn">
        Sign in to follow
      </Link>
    );
  return <FollowButton username={username} initialFollowing={state.following} />;
}

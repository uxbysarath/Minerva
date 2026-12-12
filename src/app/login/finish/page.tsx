"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { isSignInWithEmailLink, signInWithEmailLink } from "firebase/auth";
import { clientAuth, establishSession } from "@/lib/firebase/client";

const EMAIL_KEY = "minerva:emailForSignIn";

export default function FinishSignIn() {
  const [error, setError] = useState<string | null>(null);
  const [needEmail, setNeedEmail] = useState(false);
  const [email, setEmail] = useState("");
  const started = useRef(false);

  async function complete(address: string) {
    try {
      const cred = await signInWithEmailLink(clientAuth(), address, window.location.href);
      window.localStorage.removeItem(EMAIL_KEY);
      await establishSession(cred.user);
    } catch {
      setError("That sign-in link didn't work or has expired.");
    }
  }

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    async function run() {
      await Promise.resolve();
      if (!isSignInWithEmailLink(clientAuth(), window.location.href)) {
        setError("That sign-in link didn't work or has expired.");
        return;
      }
      const saved = window.localStorage.getItem(EMAIL_KEY);
      if (saved) await complete(saved);
      else setNeedEmail(true); // opened on a different device
    }
    void run();
  }, []);

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-sm flex-col justify-center px-5 text-center">
      {error ? (
        <>
          <p className="text-sm">{error}</p>
          <Link href="/login" className="btn mt-5 self-center">
            Back to sign in
          </Link>
        </>
      ) : needEmail ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setNeedEmail(false);
            void complete(email);
          }}
          className="space-y-3"
        >
          <p className="text-sm">Confirm your email to finish signing in.</p>
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="field" />
          <button className="btn w-full py-3">Continue</button>
        </form>
      ) : (
        <p className="text-sm text-muted">Signing you in…</p>
      )}
    </main>
  );
}

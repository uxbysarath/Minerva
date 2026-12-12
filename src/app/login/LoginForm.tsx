"use client";

import { useState } from "react";
import {
  GoogleAuthProvider,
  sendSignInLinkToEmail,
  signInWithPopup,
} from "firebase/auth";
import { clientAuth, establishSession } from "@/lib/firebase/client";

export const EMAIL_KEY = "minerva:emailForSignIn";

export default function LoginForm() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [message, setMessage] = useState("");

  async function google() {
    setState("idle");
    try {
      const cred = await signInWithPopup(clientAuth(), new GoogleAuthProvider());
      await establishSession(cred.user);
    } catch (e) {
      const code = (e as { code?: string }).code;
      if (code === "auth/popup-closed-by-user" || code === "auth/cancelled-popup-request") return;
      setState("error");
      setMessage("Google sign-in failed. Please try again.");
    }
  }

  async function magic(e: React.FormEvent) {
    e.preventDefault();
    setState("sending");
    try {
      await sendSignInLinkToEmail(clientAuth(), email, {
        url: `${window.location.origin}/login/finish`,
        handleCodeInApp: true,
      });
      window.localStorage.setItem(EMAIL_KEY, email);
      setState("sent");
    } catch {
      setState("error");
      setMessage("Couldn't send the link. Check the address and try again.");
    }
  }

  return (
    <div className="mt-8 space-y-4">
      <button onClick={google} className="btn-outline w-full py-3">
        Continue with Google
      </button>
      <div className="flex items-center gap-3 text-xs text-muted">
        <span className="h-px flex-1 bg-line" /> or <span className="h-px flex-1 bg-line" />
      </div>
      {state === "sent" ? (
        <p className="rounded-xl bg-card px-4 py-3 text-center text-sm">
          Check your inbox. We sent a sign-in link to <b>{email}</b>.
        </p>
      ) : (
        <form onSubmit={magic} className="space-y-3">
          <input
            type="email"
            required
            autoComplete="email"
            placeholder="you@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="field"
          />
          <button className="btn w-full py-3" disabled={state === "sending"}>
            {state === "sending" ? "Sending…" : "Email me a magic link"}
          </button>
        </form>
      )}
      {state === "error" && <p className="text-sm text-red-700">{message}</p>}
    </div>
  );
}

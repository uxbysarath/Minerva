"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function LoginForm() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [message, setMessage] = useState("");

  const redirectTo = () => `${window.location.origin}/auth/callback`;

  async function google() {
    const supabase = createClient();
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: redirectTo() },
    });
  }

  async function magic(e: React.FormEvent) {
    e.preventDefault();
    setState("sending");
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: redirectTo() },
    });
    if (error) {
      setState("error");
      setMessage(error.message);
    } else {
      setState("sent");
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
          {state === "error" && <p className="text-sm text-red-700">{message}</p>}
        </form>
      )}
    </div>
  );
}

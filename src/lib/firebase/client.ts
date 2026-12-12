"use client";

import { getApp, getApps, initializeApp } from "firebase/app";
import { getAuth, signOut, type User } from "firebase/auth";

export function clientAuth() {
  const app = getApps().length
    ? getApp()
    : initializeApp({
        apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
        authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
        projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
        appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
      });
  return getAuth(app);
}

/** Trade a fresh Firebase ID token for an httpOnly session cookie, then go home. */
export async function establishSession(user: User) {
  const idToken = await user.getIdToken();
  const res = await fetch("/api/auth/session", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ idToken }),
  });
  if (!res.ok) throw new Error("Could not start a session.");
  await signOut(clientAuth()); // the cookie is the source of truth from here
  window.location.replace("/");
}

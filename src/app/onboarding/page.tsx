import { redirect } from "next/navigation";
import { getViewer } from "@/lib/auth";
import { chooseUsername } from "@/app/actions";

export const metadata = { title: "Pick a username" };

export default async function Onboarding({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const viewer = await getViewer();
  if (!viewer) redirect("/login");
  if (viewer.profile?.username) redirect("/");
  const { error } = await searchParams;
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-sm flex-col justify-center px-5 py-10">
      <h1 className="font-serif text-3xl">Pick a username</h1>
      <p className="mt-2 text-sm text-muted">
        It becomes your public page: <span className="text-ink">/u/yourname</span>
      </p>
      <form action={chooseUsername} className="mt-6 space-y-3">
        <input
          name="username"
          required
          minLength={3}
          maxLength={20}
          pattern="[a-zA-Z0-9_]{3,20}"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          placeholder="username"
          className="field"
        />
        <p className="text-xs text-muted">3–20 letters, numbers or underscores.</p>
        {error && (
          <p className="text-sm text-red-700">
            {error === "taken" ? "That username is taken." : "Please use 3–20 letters, numbers or underscores."}
          </p>
        )}
        <button className="btn w-full py-3">Continue</button>
      </form>
    </main>
  );
}

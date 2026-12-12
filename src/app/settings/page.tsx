import { requireProfile } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/server";
import Header from "@/components/Header";
import { saveApiKey, signOut, updateSettings } from "@/app/actions";
import ImportForm from "./ImportForm";

export const metadata = { title: "Settings" };

const MESSAGES: Record<string, string> = {
  saved: "Settings saved.",
  taken: "That username is taken.",
  invalid: "Usernames are 3–20 letters, numbers or underscores.",
  error: "Something went wrong. Please try again.",
  keysaved: "API key saved.",
  keyremoved: "API key removed.",
  badkey: "That doesn't look like an Anthropic API key (it should start with sk-ant-).",
};

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ msg?: string }>;
}) {
  const { user, profile } = await requireProfile();
  const { msg } = await searchParams;
  const { data: secret } = await createAdminClient()
    .from("user_secrets")
    .select("anthropic_api_key")
    .eq("user_id", user.id)
    .maybeSingle();
  const hasKey = !!secret?.anthropic_api_key;

  return (
    <>
      <Header signedIn username={profile.username} />
      <main className="mx-auto max-w-xl space-y-12 px-5 pb-24 pt-2">
        <h1 className="font-serif text-3xl">Settings</h1>
        {msg && MESSAGES[msg] && (
          <p className="rounded-xl bg-card px-4 py-2.5 text-sm" role="status">
            {MESSAGES[msg]}
          </p>
        )}

        <section>
          <h2 className="font-serif text-xl">Profile</h2>
          <form action={updateSettings} className="mt-4 space-y-4">
            <div>
              <label className="label" htmlFor="username">Username</label>
              <input
                id="username"
                name="username"
                defaultValue={profile.username}
                required
                minLength={3}
                maxLength={20}
                pattern="[a-zA-Z0-9_]{3,20}"
                autoCapitalize="none"
                className="field"
              />
              <p className="mt-1 text-xs text-muted">Your page lives at /u/{profile.username}</p>
            </div>
            <div>
              <label className="label" htmlFor="display_name">Display name</label>
              <input
                id="display_name"
                name="display_name"
                defaultValue={profile.display_name ?? ""}
                maxLength={60}
                className="field"
              />
            </div>
            <label className="flex items-start gap-3">
              <input
                type="checkbox"
                name="is_public"
                defaultChecked={profile.is_public}
                className="mt-1 size-4 accent-[#e8a33d]"
              />
              <span className="text-sm">
                Public page
                <span className="block text-xs text-muted">
                  Anyone with your link can see your shelves. Turn off to keep them private.
                </span>
              </span>
            </label>
            <button className="btn">Save</button>
          </form>
        </section>

        <section id="import" className="scroll-mt-6">
          <h2 className="font-serif text-xl">Import from Goodreads</h2>
          <p className="mt-1 text-sm text-muted">
            On Goodreads, go to My Books → Import and export → Export Library, then upload the CSV here.
            Books already on your shelves are skipped.
          </p>
          <ImportForm />
        </section>

        <section>
          <h2 className="font-serif text-xl">Suggestions</h2>
          <p className="mt-1 text-sm text-muted">
            Suggestions use Claude and are limited to 5 a day. Add your own Anthropic API key to remove the limit.
            It stays on the server and is never shown again.
          </p>
          <form action={saveApiKey} className="mt-4 flex gap-2">
            <input
              name="api_key"
              type="password"
              autoComplete="off"
              placeholder={hasKey ? "Key saved. Paste a new one to replace it" : "sk-ant-…"}
              className="field"
            />
            <button className="btn shrink-0">{hasKey ? "Update" : "Save"}</button>
          </form>
          {hasKey && (
            <form action={saveApiKey} className="mt-2">
              <input type="hidden" name="api_key" value="" />
              <button className="text-sm text-muted underline underline-offset-2 hover:text-red-700">
                Remove my key
              </button>
            </form>
          )}
        </section>

        <section className="border-t border-line pt-6">
          <form action={signOut}>
            <button className="btn-outline">Sign out</button>
          </form>
        </section>
      </main>
    </>
  );
}

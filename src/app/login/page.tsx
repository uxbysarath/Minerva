import Link from "next/link";
import { redirect } from "next/navigation";
import { getViewer } from "@/lib/auth";
import LoginForm from "./LoginForm";

export const metadata = { title: "Sign in" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const viewer = await getViewer();
  if (viewer) redirect("/");
  const { error } = await searchParams;
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-sm flex-col justify-center px-5 py-10">
      <Link href="/" className="mb-8 self-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/icon.svg" alt="Minerva" width={72} height={72} />
      </Link>
      <h1 className="text-center font-serif text-3xl">Welcome to Minerva</h1>
      <p className="mt-2 text-center text-sm text-muted">
        Sign in to start your shelves.
      </p>
      {error && (
        <p className="mt-4 rounded-xl bg-card px-3 py-2 text-center text-sm">
          That sign-in link didn&apos;t work. Please try again.
        </p>
      )}
      <LoginForm />
    </main>
  );
}

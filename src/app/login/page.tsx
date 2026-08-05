import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { LoginForm } from "@/components/auth/login-form";
import { getSession } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Sign in",
  robots: { index: false },
};

const errorMessages: Record<string, string> = {
  invalid: "That sign-in link isn't valid. Request a new one below.",
  expired: "That sign-in link has expired. Request a new one below.",
};

export default async function LoginPage({
  searchParams,
}: PageProps<"/login">) {
  if (await getSession()) redirect("/dashboard");

  const { error } = await searchParams;
  const message = typeof error === "string" ? errorMessages[error] : undefined;

  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-6 py-20">
      <h1 className="text-3xl">Sign in</h1>
      <p className="mt-3 text-brand-text-light">
        We&rsquo;ll email you a link — no password to remember.
      </p>

      {message ? (
        <p
          role="alert"
          className="mt-6 rounded-brand border border-brand-border bg-brand-secondary p-4 text-sm text-brand-accent"
        >
          {message}
        </p>
      ) : null}

      <div className="mt-8">
        <LoginForm />
      </div>
    </main>
  );
}

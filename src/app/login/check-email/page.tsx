import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Check your email",
  robots: { index: false },
};

export default async function CheckEmailPage({
  searchParams,
}: PageProps<"/login/check-email">) {
  const { email } = await searchParams;

  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-6 py-20 text-center">
      <h1 className="text-3xl">Check your email</h1>
      <p className="mt-4 text-brand-text-light">
        {typeof email === "string" ? (
          <>
            We sent a sign-in link to <strong>{email}</strong>.
          </>
        ) : (
          "We sent you a sign-in link."
        )}{" "}
        It works once and expires in 15 minutes.
      </p>
      <p className="mt-8">
        <Link
          href="/login"
          className="text-brand-accent underline underline-offset-4"
        >
          Use a different email
        </Link>
      </p>
    </main>
  );
}

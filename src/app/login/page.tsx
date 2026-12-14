import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { requestLogin } from "@/app/actions/auth";
import { AuthForm } from "@/components/auth-form";
import { Footer, Header } from "@/components/site-chrome";

export const metadata: Metadata = { title: "Sign in" };

const ERRORS: Record<string, string> = {
  expired: "That link has expired or was already used. Request a new one below.",
  invalid: "That link isn't valid. Request a new one below.",
  server: "Something went wrong signing you in. Please request a new link.",
};

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <>
      <Header />
      <main className="mx-auto w-full max-w-md flex-1 px-6 pb-24 pt-8">
        <h1 className="text-5xl">Sign in</h1>
        <p className="mt-3 text-ink-2">We&rsquo;ll email you a link. No password needed.</p>
        <Suspense>
          <LoginError searchParams={searchParams} />
        </Suspense>
        <div className="mt-8">
          <AuthForm action={requestLogin} mode="login" />
        </div>
        <p className="mt-4 text-sm text-muted">
          New here? <Link href="/signup" className="underline">Set this up for your team</Link>
        </p>
      </main>
      <Footer />
    </>
  );
}

async function LoginError({ searchParams }: { searchParams: PageProps<"/login">["searchParams"] }) {
  const err = (await searchParams).error;
  const msg = typeof err === "string" ? ERRORS[err] : undefined;
  return msg ? (
    <p role="alert" className="mt-6 rounded-xl bg-critical/10 px-4 py-3 text-sm text-critical">
      {msg}
    </p>
  ) : null;
}

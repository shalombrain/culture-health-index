import { Suspense } from "react";
import type { Metadata } from "next";
import { verifyLink } from "@/app/actions/auth";
import { Header } from "@/components/site-chrome";

export const metadata: Metadata = { title: "Continue", robots: { index: false } };

/**
 * The emailed link lands here; a button press does the actual sign-in (POST),
 * so link-scanning email security tools can't use up the token.
 */
export default function VerifyPage({ searchParams }: PageProps<"/auth/verify">) {
  return (
    <>
      <Header />
      <main className="mx-auto w-full max-w-md flex-1 px-6 pb-24 pt-16 text-center">
        <h1 className="text-5xl">Welcome</h1>
        <p className="mt-3 text-ink-2">One click and you&rsquo;re in.</p>
        <Suspense>
          <VerifyForm searchParams={searchParams} />
        </Suspense>
      </main>
    </>
  );
}

async function VerifyForm({ searchParams }: { searchParams: PageProps<"/auth/verify">["searchParams"] }) {
  const token = (await searchParams).token;
  return (
    <form action={verifyLink} className="mt-10">
      <input type="hidden" name="token" value={typeof token === "string" ? token : ""} />
      <button type="submit" className="btn-primary w-full">
        Continue to your dashboard
      </button>
    </form>
  );
}

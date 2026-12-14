import type { Metadata } from "next";
import Link from "next/link";
import { assessment } from "@/config/assessment";
import { requestSignup } from "@/app/actions/auth";
import { AuthForm } from "@/components/auth-form";
import { Footer, Header } from "@/components/site-chrome";

export const metadata: Metadata = { title: "Set this up for your team" };

export default function SignupPage() {
  const { maxTeamResponses, minTeamResponses } = assessment;
  return (
    <>
      <Header right={<Link href="/login" className="hover:text-ink">Sign in</Link>} />
      <main className="mx-auto grid w-full max-w-5xl flex-1 gap-12 px-6 pb-24 pt-8 sm:grid-cols-2">
        <div>
          <p className="eyebrow">For teams · free</p>
          <h1 className="mt-4 text-5xl leading-tight">Hear from everyone.</h1>
          <ul className="mt-8 space-y-4 text-ink-2">
            <li>Share one anonymous link with up to {maxTeamResponses} people.</li>
            <li>No names, emails or roles are collected from your team. Ever.</li>
            <li>Results stay hidden until everyone has answered or you close the survey, so no one can be singled out.</li>
            <li>For teams of {minTeamResponses} to {maxTeamResponses} people.</li>
            <li>Close the survey to lock the result and get a full team report.</li>
            <li>Run it again later as a new round and compare.</li>
          </ul>
        </div>
        <div>
          <AuthForm action={requestSignup} mode="signup" />
          <p className="mt-4 text-sm text-muted">
            Already set up? <Link href="/login" className="underline">Sign in</Link>
          </p>
        </div>
      </main>
      <Footer />
    </>
  );
}

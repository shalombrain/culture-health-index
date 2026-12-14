import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { currentAccount } from "@/lib/auth/session";
import { UUID_RE } from "@/lib/results";
import { loadSurveyView, ownedSurvey } from "@/lib/survey-view";
import { SurveyPanel } from "@/components/survey-panel";

export const metadata: Metadata = { title: "Round", robots: { index: false } };

export default function RoundPage({ params }: PageProps<"/dashboard/rounds/[id]">) {
  return (
    <>
      <Link href="/dashboard" className="text-sm text-muted hover:text-ink">
        ← Dashboard
      </Link>
      <div className="mt-6">
        <Suspense fallback={<div className="h-96 animate-pulse rounded-3xl bg-paper-2" />}>
          <Round params={params} />
        </Suspense>
      </div>
    </>
  );
}

async function Round({ params }: { params: PageProps<"/dashboard/rounds/[id]">["params"] }) {
  const account = await currentAccount();
  if (!account) redirect("/login");
  const { id } = await params;
  if (!UUID_RE.test(id)) notFound();
  const survey = await ownedSurvey(id, account.id);
  if (!survey) notFound();
  return <SurveyPanel view={await loadSurveyView(survey)} />;
}

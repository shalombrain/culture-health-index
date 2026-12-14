import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { currentAccount } from "@/lib/auth/session";
import { store } from "@/lib/db";
import { loadSurveyView } from "@/lib/survey-view";
import { SurveyPanel, formatDate } from "@/components/survey-panel";
import { CreateSurveyForm } from "@/components/create-survey-form";

export const metadata: Metadata = { title: "Dashboard", robots: { index: false } };

export default function DashboardPage({ searchParams }: PageProps<"/dashboard">) {
  return (
    <>
      <Suspense>
        <ErrorBanner searchParams={searchParams} />
      </Suspense>
      <Suspense fallback={<div className="mt-8 h-96 animate-pulse rounded-3xl bg-paper-2" />}>
        <Dashboard />
      </Suspense>
    </>
  );
}

async function ErrorBanner({ searchParams }: { searchParams: PageProps<"/dashboard">["searchParams"] }) {
  if ((await searchParams).error !== "server") return null;
  return (
    <p role="alert" className="mb-4 rounded-xl bg-critical/10 px-4 py-3 text-sm text-critical">
      Something went wrong on our side and that didn&rsquo;t go through. Please try again in a moment.
    </p>
  );
}

async function Dashboard() {
  const account = await currentAccount();
  if (!account) redirect("/login");
  const surveys = await store.listSurveys(account.id);
  const openSurvey = surveys.find((s) => s.status === "open");
  const past = surveys.filter((s) => s.status === "closed");
  const nextRound = (surveys[0]?.round ?? 0) + 1;

  return (
    <div>
      <p className="text-sm text-muted">
        {account.name} · {account.company}
      </p>

      <div className="mt-6">
        {openSurvey ? (
          <SurveyPanel view={await loadSurveyView(openSurvey)} />
        ) : (
          <CreateSurveyForm round={nextRound} />
        )}
      </div>

      {past.length > 0 && (
        <section className="mt-16">
          <p className="eyebrow">Past rounds</p>
          <ul className="mt-4 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white/60">
            {past.map((s) => (
              <li key={s.id}>
                <Link
                  href={`/dashboard/rounds/${s.id}`}
                  className="flex flex-col gap-1 px-6 py-4 hover:bg-white sm:flex-row sm:items-center sm:justify-between"
                >
                  <span>
                    <span className="font-medium">Round {s.round}</span>
                    <span className="text-muted">
                      {" "}
                      · {formatDate(s.openedAt)}
                      {s.closedAt && ` – ${formatDate(s.closedAt)}`} · {s.responseCount} responses
                    </span>
                  </span>
                  <span className="serif text-lg">
                    {s.finalResult ? s.finalResult.archetype.name : <span className="text-muted">No result (under 5)</span>}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

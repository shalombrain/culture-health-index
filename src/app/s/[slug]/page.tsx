import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { assessment } from "@/config/assessment";
import { store } from "@/lib/db";
import { publicQuestions } from "@/lib/assessment/public";
import { DraftBanner } from "@/components/site-chrome";
import { RespondentFlow, SurveyMessage } from "./respondent-flow";

export const metadata: Metadata = { title: "Team culture check", robots: { index: false } };

export default function RespondentPage({ params }: PageProps<"/s/[slug]">) {
  return (
    <>
      <DraftBanner />
      <Suspense fallback={<div className="flex-1" />}>
        <Respondent params={params} />
      </Suspense>
    </>
  );
}

async function Respondent({ params }: { params: PageProps<"/s/[slug]">["params"] }) {
  const { slug } = await params;
  if (!/^[A-Za-z0-9_-]{8,32}$/.test(slug)) notFound();
  const survey = await store.getSurveyBySlug(slug);
  if (!survey) notFound();

  const header = (
    <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-6">
      <span className="serif text-lg">{survey.company}</span>
      <span className="text-sm text-muted">{assessment.brand.productName}</span>
    </header>
  );

  if (survey.status === "closed") {
    return (
      <>
        {header}
        <main className="flex flex-1 flex-col">
          <SurveyMessage kind="closed" company={survey.company} />
        </main>
      </>
    );
  }
  if (survey.responseCount >= assessment.maxTeamResponses) {
    return (
      <>
        {header}
        <main className="flex flex-1 flex-col">
          <SurveyMessage
            kind="full"
            company={survey.company}
            booking={{ url: assessment.brand.bookingUrl, name: assessment.brand.preparedBy }}
          />
        </main>
      </>
    );
  }

  return (
    <>
      {header}
      <main className="flex-1">
        <RespondentFlow
          slug={slug}
          company={survey.company}
          questions={publicQuestions("employee", survey.company)}
          intro={assessment.roleIntro.employee}
          booking={{ url: assessment.brand.bookingUrl, name: assessment.brand.preparedBy }}
        />
      </main>
    </>
  );
}

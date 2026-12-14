"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { PublicQuestion } from "@/lib/assessment/public";
import { AssessmentFlow } from "@/components/assessment-flow";
import { submitTeam } from "@/app/actions/survey";

type Phase = "intro" | "answering" | "thanks" | "already" | "closed" | "full";

/** Browser-only duplicate check. Nothing identifying is stored on the server. */
const doneKey = (slug: string) => `chi:answered:${slug}`;

export function RespondentFlow({
  slug,
  company,
  questions,
  intro,
  booking,
}: {
  slug: string;
  company: string;
  questions: PublicQuestion[];
  intro: string;
  booking: { url: string; name: string };
}) {
  const [phase, setPhase] = useState<Phase>("intro");

  useEffect(() => {
    try {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- read browser-only flag after mount
      if (localStorage.getItem(doneKey(slug))) setPhase("already");
    } catch {}
  }, [slug]);

  if (phase === "thanks" || phase === "already" || phase === "closed" || phase === "full") {
    return <SurveyMessage kind={phase} company={company} onAgain={phase === "already" ? () => setPhase("intro") : undefined} booking={booking} />;
  }

  if (phase === "answering") {
    return (
      <AssessmentFlow
        questions={questions}
        storageKey={`chi:team:${slug}`}
        intro={intro}
        submitLabel="Submit anonymously"
        onExit={() => setPhase("intro")}
        onSubmit={async (v) => {
          const res = await submitTeam({ slug, ...v });
          if ("error" in res) return res.error;
          if (res.outcome === "ok") {
            try {
              localStorage.setItem(doneKey(slug), "1");
            } catch {}
            setPhase("thanks");
          } else if (res.outcome === "missing") {
            return "This survey link isn't valid any more.";
          } else {
            setPhase(res.outcome);
          }
        }}
      />
    );
  }

  return (
    <div className="mx-auto w-full max-w-2xl px-6 pb-24 pt-10">
      <p className="eyebrow">{company} · Team culture check</p>
      <h1 className="mt-4 text-5xl leading-tight">How does work really feel here?</h1>
      <p className="mt-5 text-lg leading-relaxed text-ink-2">
        You&rsquo;ve been invited to answer 12 short questions about the culture at {company}. It takes
        about 4 minutes.
      </p>
      <div className="card mt-8 p-6">
        <p className="font-medium">You are completely anonymous.</p>
        <ul className="mt-3 space-y-2 text-sm leading-relaxed text-ink-2">
          <li>We don&rsquo;t ask for your name, email, role, team or anything else about you.</li>
          <li>Your manager only sees totals, never your individual answers.</li>
          <li>Nothing is shown until the survey closes or everyone has answered, and never for fewer than 5 people.</li>
          <li>Optional comments are shown without names, mixed up by question.</li>
        </ul>
      </div>
      <button type="button" onClick={() => setPhase("answering")} className="btn-primary mt-8">
        Start · 12 questions
      </button>
    </div>
  );
}

export function SurveyMessage({
  kind,
  company,
  onAgain,
  booking,
}: {
  kind: "thanks" | "already" | "closed" | "full";
  company: string;
  onAgain?: () => void;
  booking?: { url: string; name: string };
}) {
  const copy = {
    thanks: {
      title: "Thank you.",
      body: `Your answers have been added anonymously to ${company}'s results. Honest answers are how things get better.`,
    },
    already: {
      title: "You've already answered.",
      body: "This browser has already sent a response to this survey. Thank you for taking part.",
    },
    closed: {
      title: "This survey has closed.",
      body: `${company} is no longer collecting answers on this link. Thank you for your interest.`,
    },
    full: {
      title: "This survey is full.",
      body: `This link has reached its limit of responses. For larger teams, ${company} can run a facilitated culture engagement instead.`,
    },
  }[kind];

  return (
    <div className="mx-auto w-full max-w-2xl flex-1 px-6 pb-24 pt-16">
      <h1 className="text-5xl leading-tight">{copy.title}</h1>
      <p className="mt-5 text-lg leading-relaxed text-ink-2">{copy.body}</p>
      {kind === "full" && booking && (
        <a href={booking.url} target="_blank" rel="noopener" className="btn-primary mt-8">
          Talk to {booking.name}&rsquo;s team about a facilitated engagement
        </a>
      )}
      {kind === "thanks" && (
        <div className="card mt-10 p-6">
          <p className="font-medium">Curious about your own workplace?</p>
          <p className="mt-2 text-sm text-ink-2">
            Anyone can take the Culture Health Index on their own, for free.
          </p>
          <Link href="/" className="btn-secondary mt-4">
            Learn more
          </Link>
        </div>
      )}
      {onAgain && (
        <button type="button" onClick={onAgain} className="mt-8 text-sm text-muted underline underline-offset-4">
          Someone else on this device? Answer separately
        </button>
      )}
    </div>
  );
}

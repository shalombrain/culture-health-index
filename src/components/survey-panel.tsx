import { assessment } from "@/config/assessment";
import { env } from "@/lib/env";
import type { SurveyView } from "@/lib/survey-view";
import { ResultView } from "@/components/result-view";
import { CommentsView, SpreadView } from "@/components/team-panels";
import { CopyButton } from "@/components/copy-button";
import { AutoRefresh } from "@/components/auto-refresh";
import { CloseSurveyButton } from "@/components/close-survey-button";

export function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

export function SurveyPanel({ view }: { view: SurveyView }) {
  const { survey } = view;
  const { minTeamResponses, maxTeamResponses, brand } = assessment;
  const open = survey.status === "open";
  const link = `${env.siteUrl}/s/${survey.slug}`;
  const full = view.responses >= maxTeamResponses;

  return (
    <div>
      {open && <AutoRefresh seconds={10} />}

      {/* Round header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">
            Round {survey.round} · opened {formatDate(survey.openedAt)}
            {survey.closedAt && ` · closed ${formatDate(survey.closedAt)}`}
          </p>
          <h1 className="mt-3 text-4xl">
            {open ? "Collecting answers" : "Closed"}
            <span className="text-muted"> · {view.responses} of {survey.teamSize} answered</span>
          </h1>
        </div>
        {open && <CloseSurveyButton surveyId={survey.id} enough={view.responses >= minTeamResponses} />}
        {!open && view.state === "Final" && (
          <a href={`/api/report/team/${survey.id}`} className="btn-primary">
            Download team report (PDF)
          </a>
        )}
      </div>

      {/* Share link */}
      {open && (
        <div className="card mt-6 flex flex-col gap-3 p-5 sm:flex-row sm:items-center">
          <div className="min-w-0 flex-1">
            <p className="text-sm text-muted">Share this anonymous link with your team</p>
            <p className="mt-1 truncate font-mono text-[15px]">{link}</p>
          </div>
          <CopyButton value={link} className="btn-primary" />
        </div>
      )}

      {open && full && (
        <div className="mt-4 rounded-2xl bg-paper-2 p-5 text-sm leading-relaxed">
          This link has reached its limit of {maxTeamResponses} responses and is no longer accepting
          answers. For larger teams,{" "}
          <a href={brand.bookingUrl} className="underline" target="_blank" rel="noopener">
            talk to {brand.preparedBy}&rsquo;s team about a facilitated engagement
          </a>
          .
        </div>
      )}

      {view.state === "waiting" ? (
        <div className="mt-8 rounded-3xl bg-night px-6 py-12 text-paper sm:px-12">
          <p className="text-sm text-paper/60">
            {open ? "Results appear when everyone has answered or you close the survey" : "No result for this round"}
          </p>
          <p className="serif mt-3 text-6xl">
            {view.responses} <span className="text-paper/40">/ {survey.teamSize}</span>
          </p>
          <div className="mt-6 h-2 max-w-sm overflow-hidden rounded-full bg-paper/15" aria-hidden>
            <div
              className="h-full rounded-full bg-paper transition-[width]"
              style={{ width: `${Math.min(100, (view.responses / Math.max(survey.teamSize, 1)) * 100)}%` }}
            />
          </div>
          <p className="mt-6 max-w-xl leading-relaxed text-paper/70">
            {open
              ? view.responses < minTeamResponses
                ? `Answers stay hidden while people are still responding, so no one can be singled out. You'll need at least ${minTeamResponses} responses for a result. This page updates by itself.`
                : "Answers stay hidden while people are still responding, so no one can be singled out. Close the survey whenever you're ready to see the result. This page updates by itself."
              : `This round closed with fewer than ${minTeamResponses} responses, so there is no result to show.`}
          </p>
        </div>
      ) : (
        <div className="mt-8">
          <ResultView
            result={view.result}
            company={survey.company}
            status={view.state}
            participation={{ responses: view.responses, teamSize: survey.teamSize }}
            actions={
              <>
                {view.state === "Final" && (
                  <a href={`/api/report/team/${survey.id}`} className="btn-primary">
                    Download team report
                  </a>
                )}
                <a href={brand.bookingUrl} target="_blank" rel="noopener" className="btn-secondary">
                  Book a {brand.deepDiveName}
                </a>
              </>
            }
          />
          {view.state === "Provisional" && (
            <p className="mt-4 text-sm text-muted">
              Everyone has answered. Close the survey to lock this result as final and get the team report.
            </p>
          )}
          <SpreadView spread={view.spread} company={survey.company} />
          <CommentsView groups={view.comments} />
        </div>
      )}
    </div>
  );
}

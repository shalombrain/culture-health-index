import { currentAccount } from "@/lib/auth/session";
import { renderTeamPdf } from "@/lib/pdf/render";
import { UUID_RE } from "@/lib/results";
import { loadSurveyView, ownedSurvey } from "@/lib/survey-view";

/** Team report: account holder only, closed rounds with a final result only. */
export async function GET(_req: Request, ctx: RouteContext<"/api/report/team/[id]">) {
  const account = await currentAccount();
  if (!account) return new Response("Sign in required", { status: 401 });
  const { id } = await ctx.params;
  if (!UUID_RE.test(id)) return new Response("Not found", { status: 404 });
  const survey = await ownedSurvey(id, account.id);
  if (!survey) return new Response("Not found", { status: 404 });

  const view = await loadSurveyView(survey);
  if (view.state !== "Final") return new Response("Report available once the survey is closed with 5 or more responses", { status: 409 });

  const pdf = await renderTeamPdf({
    company: survey.company,
    round: survey.round,
    closedAt: new Date(survey.closedAt ?? Date.now()),
    teamSize: survey.teamSize,
    result: view.result,
    spread: view.spread,
    comments: view.comments,
  });
  const name = survey.company.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "team";
  return new Response(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="culture-health-index-${name}-round-${survey.round}.pdf"`,
      "Cache-Control": "private, no-store",
    },
  });
}

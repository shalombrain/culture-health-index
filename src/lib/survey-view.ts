import "server-only";
import { assessment } from "@/config/assessment";
import { store, type Survey } from "@/lib/db";
import { withCompany } from "@/lib/content";
import { spread, type QuestionSpread, type Result } from "@/lib/scoring";
import { scoreStored } from "@/lib/results";
import { resultsVisible } from "@/lib/visibility";

export interface CommentGroup {
  questionId: string;
  prompt: string;
  comments: string[];
}

export type SurveyView =
  | { survey: Survey; state: "waiting"; responses: number }
  | {
      survey: Survey;
      state: "Provisional" | "Final";
      responses: number;
      result: Result;
      spread: QuestionSpread[];
      comments: CommentGroup[];
    };

/** Deterministic shuffle so comment order never reflects arrival order. */
function seededShuffle<T>(items: T[], seed: string): T[] {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    const j = ((h ^= h >>> 16) >>> 0) % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/**
 * Everything the account holder may see for one survey. Enforces the rules
 * server-side: until results are visible, only a count; spread as counts only;
 * comments unattributed, grouped by question, shuffled.
 */
export async function loadSurveyView(survey: Survey): Promise<SurveyView> {
  const responses = await store.listResponses(survey.id);
  const n = responses.length;
  if (!resultsVisible(survey, n)) return { survey, state: "waiting", responses: n };

  const result =
    survey.status === "closed" && survey.finalResult ? survey.finalResult : scoreStored(responses);
  if (!result) return { survey, state: "waiting", responses: n };

  const comments: CommentGroup[] = assessment.questions
    .map((q) => ({
      questionId: q.id,
      prompt: withCompany(q.prompt.employee, survey.company),
      comments: seededShuffle(
        responses.map((r) => r.comments[q.id]).filter((c): c is string => Boolean(c)),
        `${survey.id}:${q.id}`,
      ),
    }))
    .filter((g) => g.comments.length > 0);

  return {
    survey,
    state: survey.status === "closed" ? "Final" : "Provisional",
    responses: n,
    result,
    spread: spread(
      assessment,
      responses.map((r) => r.answers),
    ),
    comments,
  };
}

/** Survey owned by this account, or null. */
export async function ownedSurvey(id: string, accountId: string): Promise<Survey | null> {
  const s = await store.getSurvey(id);
  return s && s.ownerId === accountId ? s : null;
}

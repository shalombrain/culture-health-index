import { assessment } from "@/config/assessment";

/**
 * Whether the account holder may see team results yet. Nothing is shown until
 * the survey is closed or everyone in the stated team size has answered, and
 * never below the anonymity minimum.
 */
export function resultsVisible(
  survey: { status: "open" | "closed"; teamSize: number },
  responses: number,
  minimum = assessment.minTeamResponses,
): boolean {
  if (responses < minimum) return false;
  return survey.status === "closed" || responses >= survey.teamSize;
}

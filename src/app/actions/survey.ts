"use server";

import { guarded, TRY_AGAIN } from "@/lib/guarded";
import { nanoid } from "nanoid";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { assessment } from "@/config/assessment";
import { store } from "@/lib/db";
import { currentAccount, endSession } from "@/lib/auth/session";
import { cleanSubmission } from "@/lib/assessment/validate";
import { scoreStored, UUID_RE } from "@/lib/results";
import { ownedSurvey } from "@/lib/survey-view";

export type SurveyFormState = { error?: string; tooLarge?: boolean } | undefined;

export async function createSurvey(_prev: SurveyFormState, form: FormData): Promise<SurveyFormState> {
  return guarded("create survey", () => createSurveyImpl(_prev, form), () => ({ error: TRY_AGAIN }));
}

async function createSurveyImpl(_prev: SurveyFormState, form: FormData): Promise<SurveyFormState> {
  const account = await currentAccount();
  if (!account) redirect("/login");

  const teamSize = Number(form.get("teamSize"));
  const { minTeamResponses: min, maxTeamResponses: max } = assessment;
  if (!Number.isInteger(teamSize) || teamSize < 1) {
    return { error: "Enter your team size as a whole number." };
  }
  if (teamSize > max) {
    return { error: `Team surveys cover up to ${max} people.`, tooLarge: true };
  }
  if (teamSize < min) {
    return {
      error: `Team surveys need at least ${min} people, so no one's answers can be singled out. For a smaller group, take the assessment on your own.`,
    };
  }
  const surveys = await store.listSurveys(account.id);
  if (surveys.some((s) => s.status === "open")) {
    return { error: "Close your current survey before starting a new round." };
  }
  await store.createSurvey({
    ownerId: account.id,
    slug: nanoid(12),
    company: account.company,
    teamSize,
    round: (surveys[0]?.round ?? 0) + 1,
    status: "open",
  });
  revalidatePath("/dashboard");
  redirect("/dashboard");
}

export async function closeSurvey(form: FormData): Promise<void> {
  return guarded("close survey", () => closeSurveyImpl(form), () => redirect("/dashboard?error=server"));
}

async function closeSurveyImpl(form: FormData): Promise<void> {
  const account = await currentAccount();
  if (!account) redirect("/login");
  const id = form.get("surveyId");
  if (typeof id !== "string" || !UUID_RE.test(id)) return;
  const survey = await ownedSurvey(id, account.id);
  if (!survey || survey.status !== "open") return;

  const responses = await store.listResponses(survey.id);
  const final = responses.length >= assessment.minTeamResponses ? scoreStored(responses) : null;
  await store.closeSurvey(survey.id, final);
  revalidatePath("/dashboard");
  redirect(`/dashboard/rounds/${survey.id}`);
}

export async function deleteMyAccount(form: FormData): Promise<void> {
  return guarded("delete account", () => deleteMyAccountImpl(form), () => redirect("/dashboard/settings?error=server"));
}

async function deleteMyAccountImpl(form: FormData): Promise<void> {
  const account = await currentAccount();
  if (!account) redirect("/login");
  if (form.get("confirm") !== "DELETE") redirect("/dashboard/settings?error=confirm");
  await store.deleteAccount(account.id);
  await endSession();
  redirect("/?deleted=1");
}

/** Anonymous team response. Collects no personal data. */
export async function submitTeam(input: {
  slug: unknown;
  answers: unknown;
  comments: unknown;
}): Promise<{ outcome: "ok" | "closed" | "full" | "missing" } | { error: string }> {
  return guarded("team submit", () => submitTeamImpl(input), () => ({ error: "We couldn't save your answers just now. Please try again in a moment." }));
}

async function submitTeamImpl(input: {
  slug: unknown;
  answers: unknown;
  comments: unknown;
}): Promise<{ outcome: "ok" | "closed" | "full" | "missing" } | { error: string }> {
  if (typeof input.slug !== "string" || !/^[A-Za-z0-9_-]{8,32}$/.test(input.slug)) {
    return { outcome: "missing" };
  }
  const clean = cleanSubmission({ role: "employee", answers: input.answers, comments: input.comments });
  if (!clean) return { error: "Please answer every question." };
  const outcome = await store.submitTeamResponse(
    input.slug,
    {
      surveyId: null, // set by the store from the slug
      mode: "team",
      role: "employee",
      company: null,
      answers: clean.answers,
      comments: clean.comments,
      configVersion: assessment.version,
    },
    assessment.maxTeamResponses,
  );
  return { outcome };
}

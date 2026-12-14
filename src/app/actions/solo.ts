"use server";

import { guarded } from "@/lib/guarded";
import { assessment } from "@/config/assessment";
import { store } from "@/lib/db";
import { cleanSubmission, cleanText } from "@/lib/assessment/validate";

export async function submitSolo(input: {
  role: unknown;
  company: unknown;
  answers: unknown;
  comments: unknown;
}): Promise<{ id: string } | { error: string }> {
  return guarded("solo submit", () => submitSoloImpl(input), () => ({ error: "We couldn't save your answers just now. Please try again in a moment." }));
}

async function submitSoloImpl(input: {
  role: unknown;
  company: unknown;
  answers: unknown;
  comments: unknown;
}): Promise<{ id: string } | { error: string }> {
  const clean = cleanSubmission(input);
  if (!clean) return { error: "Please answer every question." };
  const company = cleanText(input.company, 80) || null;

  const row = await store.createResponse({
    surveyId: null,
    mode: "solo",
    role: clean.role,
    company,
    answers: clean.answers,
    comments: clean.comments,
    configVersion: assessment.version,
  });
  return { id: row.id };
}

import { assessment } from "@/config/assessment";
import { ROLES, type Role } from "@/lib/config/types";
import { isComplete, type Answers } from "@/lib/scoring";

export const COMMENT_MAX = 1000;

export interface SubmissionInput {
  role: unknown;
  answers: unknown;
  comments: unknown;
}

/** Validates untrusted input from the browser. Returns clean values or null. */
export function cleanSubmission(input: SubmissionInput): {
  role: Role;
  answers: Answers;
  comments: Record<string, string>;
} | null {
  if (!ROLES.includes(input.role as Role)) return null;
  if (!input.answers || typeof input.answers !== "object") return null;

  const answers: Answers = {};
  for (const q of assessment.questions) {
    const v = (input.answers as Record<string, unknown>)[q.id];
    if (typeof v === "string") answers[q.id] = v;
  }
  if (!isComplete(assessment, answers)) return null;

  const comments: Record<string, string> = {};
  if (input.comments && typeof input.comments === "object") {
    for (const q of assessment.questions) {
      const v = (input.comments as Record<string, unknown>)[q.id];
      if (typeof v === "string" && v.trim()) comments[q.id] = v.trim().slice(0, COMMENT_MAX);
    }
  }
  return { role: input.role as Role, answers, comments };
}

export function cleanText(v: unknown, max: number): string {
  return typeof v === "string" ? v.trim().replace(/\s+/g, " ").slice(0, max) : "";
}

export function cleanEmail(v: unknown): string | null {
  const s = cleanText(v, 254).toLowerCase();
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s) ? s : null;
}

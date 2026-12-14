import { assessment } from "@/config/assessment";
import type { Role } from "@/lib/config/types";
import { withCompany } from "@/lib/content";

/** Question text safe to send to the browser: no points or healthy flags. */
export interface PublicQuestion {
  id: string;
  pillar: string;
  prompt: string;
  options: { id: string; text: string }[];
}

export function publicQuestions(role: Role, company?: string): PublicQuestion[] {
  return assessment.questions.map((q) => ({
    id: q.id,
    pillar: assessment.pillars.find((p) => p.id === q.pillar)!.name,
    prompt: withCompany(q.prompt[role], company),
    options: q.options.map((o) => ({ id: o.id, text: withCompany(o.text[role], company) })),
  }));
}

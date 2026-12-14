import type {
  AssessmentConfig,
  PillarBlock,
  PillarId,
  Role,
} from "@/lib/config/types";
import { fill, formatPercent, type PillarResult, type Result } from "@/lib/scoring";

/** Best block for a pillar: exact condition if written, else High/Low. */
export function pillarBlock(config: AssessmentConfig, r: PillarResult): PillarBlock {
  const lib = config.pillarContent[r.pillar];
  const block = lib[r.condition] ?? lib[r.level];
  if (!block) throw new Error(`No content for ${r.pillar} ${r.condition}/${r.level}`);
  return block;
}

/** Pillar block with numbers and company filled in. */
export function filledPillarBlock(
  config: AssessmentConfig,
  result: Result,
  pillar: PillarId,
  company: string,
): PillarBlock {
  const r = result.pillars[pillar];
  const block = pillarBlock(config, r);
  const values = {
    company: company || "your company",
    healthy: r.healthy,
    total: r.totalAnswers,
    score: formatPercent(r.percent),
    respondents: result.respondents,
    highPeople: r.highPeople,
  };
  return {
    diagnosis: fill(block.diagnosis, values),
    cause: fill(block.cause, values),
    impact: fill(block.impact, values),
    recommendations: [
      fill(block.recommendations[0], values),
      fill(block.recommendations[1], values),
    ],
  };
}

export function withCompany(text: string, company: string | undefined): string {
  return fill(text, { company: company?.trim() || "the company" });
}

export function pillarName(config: AssessmentConfig, id: PillarId): string {
  return config.pillars.find((p) => p.id === id)!.name;
}

export function bandColor(config: AssessmentConfig, condition: string): string {
  return config.bands.find((b) => b.condition === condition)?.color ?? "#888";
}

/** "2 of 3 answers healthy" */
export function healthyLine(r: PillarResult): string {
  return `${r.healthy} of ${r.totalAnswers} answers healthy`;
}

/** "8 of 12 people scored High" — team only. */
export function peopleLine(r: PillarResult, respondents: number): string {
  return `${r.highPeople} of ${respondents} ${respondents === 1 ? "person" : "people"} scored High`;
}

export function questionText(
  config: AssessmentConfig,
  questionId: string,
  role: Role,
  company?: string,
) {
  const q = config.questions.find((x) => x.id === questionId)!;
  return {
    prompt: withCompany(q.prompt[role], company),
    options: q.options.map((o) => ({ id: o.id, text: withCompany(o.text[role], company) })),
  };
}

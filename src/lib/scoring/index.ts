/**
 * Rule-based scoring engine. Pure functions, no I/O, no AI.
 * Every number comes from the configuration passed in.
 */
import {
  PILLAR_IDS,
  type ArchetypeConfig,
  type AssessmentConfig,
  type Condition,
  type Level,
  type PillarId,
  type Profile,
  type QuestionConfig,
} from "@/lib/config/types";

/** questionId → optionId */
export type Answers = Record<string, string>;

export interface PillarResult {
  pillar: PillarId;
  points: number;
  possible: number;
  /** 0–100 */
  percent: number;
  condition: Condition;
  level: Level;
  /** Healthy answers across all respondents for this pillar. */
  healthy: number;
  /** respondents × questions in pillar */
  totalAnswers: number;
  /** People whose own pillar score is High. */
  highPeople: number;
  lowPeople: number;
}

export interface Result {
  configVersion: string;
  respondents: number;
  points: number;
  possible: number;
  percent: number;
  condition: Condition;
  pillars: Record<PillarId, PillarResult>;
  profile: Profile;
  archetype: ArchetypeConfig;
  /** True when the profile has its own archetype (not a nearest-match home). */
  directMatch: boolean;
}

const MAX_POINTS = 5;

/** Percent without float drift: points*100/possible. */
export function toPercent(points: number, possible: number): number {
  if (possible <= 0) return 0;
  return (points * 100) / possible;
}

export function conditionFor(config: AssessmentConfig, percent: number): Condition {
  const bands = [...config.bands].sort((a, b) => b.min - a.min);
  for (const band of bands) {
    if (percent + 1e-9 >= band.min) return band.condition;
  }
  return bands[bands.length - 1].condition;
}

export function levelFor(config: AssessmentConfig, percent: number): Level {
  return percent + 1e-9 >= config.highThreshold ? "High" : "Low";
}

export function profileOf(levels: Record<PillarId, Level>): Profile {
  return PILLAR_IDS.map((p) => levels[p][0]).join("");
}

function hamming(a: Profile, b: Profile): number {
  let d = 0;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) d++;
  return d;
}

/**
 * Profile → archetype. Direct match first, then explicit override, then the
 * nearest archetype (fewest differing pillars), ties going to the less healthy
 * one (higher rank number).
 */
export function resolveArchetype(
  config: AssessmentConfig,
  profile: Profile,
): { archetype: ArchetypeConfig; directMatch: boolean } {
  const direct = config.archetypes.find((a) => a.profile === profile);
  if (direct) return { archetype: direct, directMatch: true };

  const overrideId = config.profileOverrides[profile];
  if (overrideId) {
    const a = config.archetypes.find((x) => x.id === overrideId);
    if (a) return { archetype: a, directMatch: false };
  }

  const sorted = [...config.archetypes].sort((a, b) => {
    const d = hamming(profile, a.profile) - hamming(profile, b.profile);
    return d !== 0 ? d : b.rank - a.rank;
  });
  return { archetype: sorted[0], directMatch: false };
}

function optionFor(q: QuestionConfig, optionId: string | undefined) {
  if (!optionId) return undefined;
  return q.options.find((o) => o.id === optionId);
}

export function questionsByPillar(config: AssessmentConfig): Record<PillarId, QuestionConfig[]> {
  const out = Object.fromEntries(PILLAR_IDS.map((p) => [p, [] as QuestionConfig[]])) as Record<
    PillarId,
    QuestionConfig[]
  >;
  for (const q of config.questions) out[q.pillar].push(q);
  return out;
}

/** True when every question has a valid option chosen. */
export function isComplete(config: AssessmentConfig, answers: Answers): boolean {
  return config.questions.every((q) => optionFor(q, answers[q.id]) !== undefined);
}

/**
 * Score one or more complete answer sets (solo = 1, team = n).
 * Throws on incomplete or invalid answers.
 */
export function score(config: AssessmentConfig, responses: Answers[]): Result {
  if (responses.length === 0) throw new Error("No responses to score");
  for (const r of responses) {
    if (!isComplete(config, r)) throw new Error("Incomplete or invalid answers");
  }

  const n = responses.length;
  const byPillar = questionsByPillar(config);
  const pillars = {} as Record<PillarId, PillarResult>;
  let totalPoints = 0;
  let totalPossible = 0;

  for (const pillar of PILLAR_IDS) {
    const qs = byPillar[pillar];
    const personPossible = qs.length * MAX_POINTS;
    let points = 0;
    let healthy = 0;
    let highPeople = 0;

    for (const r of responses) {
      let personPoints = 0;
      for (const q of qs) {
        const opt = optionFor(q, r[q.id])!;
        personPoints += opt.points;
        if (opt.healthy) healthy++;
      }
      points += personPoints;
      if (levelFor(config, toPercent(personPoints, personPossible)) === "High") highPeople++;
    }

    const possible = n * personPossible;
    const percent = toPercent(points, possible);
    pillars[pillar] = {
      pillar,
      points,
      possible,
      percent,
      condition: conditionFor(config, percent),
      level: levelFor(config, percent),
      healthy,
      totalAnswers: n * qs.length,
      highPeople,
      lowPeople: n - highPeople,
    };
    totalPoints += points;
    totalPossible += possible;
  }

  const profile = profileOf(
    Object.fromEntries(PILLAR_IDS.map((p) => [p, pillars[p].level])) as Record<PillarId, Level>,
  );
  const { archetype, directMatch } = resolveArchetype(config, profile);
  const percent = toPercent(totalPoints, totalPossible);

  return {
    configVersion: config.version,
    respondents: n,
    points: totalPoints,
    possible: totalPossible,
    percent,
    condition: conditionFor(config, percent),
    pillars,
    profile,
    archetype,
    directMatch,
  };
}

export interface QuestionSpread {
  questionId: string;
  pillar: PillarId;
  counts: Record<string, number>;
  healthy: number;
  total: number;
  /**
   * 0 (everyone agrees) to 1 (answers spread evenly across all options).
   * Normalised Shannon entropy of the option counts.
   */
  disagreement: number;
}

/** Per-question option counts. Never exposes individual answer sets. */
export function spread(config: AssessmentConfig, responses: Answers[]): QuestionSpread[] {
  return config.questions.map((q) => {
    const counts: Record<string, number> = Object.fromEntries(q.options.map((o) => [o.id, 0]));
    let healthy = 0;
    let total = 0;
    for (const r of responses) {
      const opt = optionFor(q, r[q.id]);
      if (!opt) continue;
      counts[opt.id]++;
      total++;
      if (opt.healthy) healthy++;
    }
    let entropy = 0;
    for (const c of Object.values(counts)) {
      if (c === 0) continue;
      const p = c / total;
      entropy -= p * Math.log(p);
    }
    const disagreement = total > 0 ? entropy / Math.log(q.options.length) : 0;
    return { questionId: q.id, pillar: q.pillar, counts, healthy, total, disagreement };
  });
}

/** Fill {tokens} in a template. Unknown tokens are left as-is. */
export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (m, key: string) =>
    key in values ? String(values[key]) : m,
  );
}

/** "78.9%" — one decimal, trailing .0 dropped. */
export function formatPercent(percent: number): string {
  const rounded = Math.round(percent * 10) / 10;
  return `${Number.isInteger(rounded) ? rounded.toFixed(0) : rounded.toFixed(1)}%`;
}

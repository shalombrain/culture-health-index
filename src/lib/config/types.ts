/**
 * Shapes for the single editable assessment configuration.
 * Content lives in src/config/assessment.ts; logic never hard-codes questions,
 * points, bands, archetypes or copy.
 */

export const PILLAR_IDS = ["trust", "clarity", "voice", "commitment"] as const;
export type PillarId = (typeof PILLAR_IDS)[number];

export const ROLES = ["employee", "employer"] as const;
export type Role = (typeof ROLES)[number];

export const CONDITIONS = ["Great", "Good", "Fair", "Weak", "Critical"] as const;
export type Condition = (typeof CONDITIONS)[number];

export type Level = "High" | "Low";

/** Four letters in pillar order Trust · Clarity · Voice · Commitment, e.g. "LLHH". */
export type Profile = string;

/** Text that differs for an employee answering vs an employer answering solo. */
export type RoleText = Record<Role, string>;

export interface OptionConfig {
  id: string;
  text: RoleText;
  /** 1 = least healthy, 5 = healthiest. */
  points: number;
  healthy: boolean;
}

export interface QuestionConfig {
  id: string;
  pillar: PillarId;
  /** May contain {company}. */
  prompt: RoleText;
  options: OptionConfig[];
}

export interface PillarConfig {
  id: PillarId;
  name: string;
  /** What the pillar measures, may contain {company}. */
  measures: RoleText;
}

export interface BandConfig {
  condition: Condition;
  /** Inclusive lower bound, percent (0–100). */
  min: number;
  color: string;
}

export interface ArchetypeConfig {
  id: string;
  /** 1 = healthiest, 10 = most toxic. */
  rank: number;
  name: string;
  profile: Profile;
  summary: string;
  description: string;
  nextSteps: string[];
}

/**
 * Diagnosis copy for one pillar at one level or condition.
 * Templates may use {company}, {healthy}, {total}, {score}, {respondents},
 * {highPeople}.
 */
export interface PillarBlock {
  diagnosis: string;
  cause: string;
  impact: string;
  recommendations: [string, string];
}

export interface BrandConfig {
  productName: string;
  /** e.g. "Victor Fatanmi's Culture Health Index" */
  footer: string;
  preparedBy: string;
  credit: string;
  senderName: string;
  senderEmail: string;
  contactEmail: string;
  bookingUrl: string;
  deepDiveName: string;
  tagline: string;
}

export interface AssessmentConfig {
  /** Stored with every response and closed round. Bump on any content change. */
  version: string;
  draft: boolean;
  pillars: PillarConfig[];
  questions: QuestionConfig[];
  bands: BandConfig[];
  /** Percent at or above which a pillar is High. */
  highThreshold: number;
  /** Minimum team responses before any result is shown. */
  minTeamResponses: number;
  /** Hard cap per team survey link. */
  maxTeamResponses: number;
  archetypes: ArchetypeConfig[];
  /**
   * Explicit homes for profiles that have no archetype of their own.
   * Any profile not listed falls back to the nearest-archetype rule.
   */
  profileOverrides: Record<Profile, string>;
  pillarContent: Record<PillarId, Partial<Record<Level | Condition, PillarBlock>>>;
  brand: BrandConfig;
  /** Line shown before the questions when answering solo. */
  roleIntro: RoleText;
}

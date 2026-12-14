import type { Role } from "@/lib/config/types";
import type { Answers, Result } from "@/lib/scoring";

export interface StoredResponse {
  id: string;
  surveyId: string | null;
  mode: "solo" | "team";
  role: Role;
  /** Solo only: company typed by the visitor. Team responses carry none. */
  company: string | null;
  answers: Answers;
  /** questionId → comment. Never scored. */
  comments: Record<string, string>;
  configVersion: string;
  createdAt: string;
}

export type NewResponse = Omit<StoredResponse, "id" | "createdAt">;

export interface Account {
  id: string;
  email: string;
  name: string;
  company: string;
  newsletterConsent: boolean;
  createdAt: string;
}

export interface Survey {
  id: string;
  ownerId: string;
  /** Public, unguessable link id. */
  slug: string;
  company: string;
  teamSize: number;
  round: number;
  status: "open" | "closed";
  openedAt: string;
  closedAt: string | null;
  /** Locked on close. */
  finalResult: Result | null;
  responseCount: number;
}

export interface EmailCapture {
  email: string;
  source: "download" | "signup";
  consent: boolean;
  responseId: string | null;
  surveyId: string | null;
}

/** Details held with a sign-up link until it is clicked. */
export interface SignupMeta {
  name: string;
  company: string;
  newsletterConsent: boolean;
}

export type SubmitOutcome = "ok" | "closed" | "full" | "missing";

export interface Store {
  createResponse(r: NewResponse): Promise<StoredResponse>;
  getResponse(id: string): Promise<StoredResponse | null>;
  listResponses(surveyId: string): Promise<StoredResponse[]>;
  /** Atomically checks the survey is open and under the cap, then inserts. */
  submitTeamResponse(slug: string, r: NewResponse, cap: number): Promise<SubmitOutcome>;

  addEmailCapture(c: EmailCapture): Promise<void>;
  hasEmailCapture(responseId: string): Promise<boolean>;

  getAccount(id: string): Promise<Account | null>;
  getAccountByEmail(email: string): Promise<Account | null>;
  createAccount(a: Omit<Account, "id" | "createdAt">): Promise<Account>;
  /** Deletes the account, its surveys and their responses. */
  deleteAccount(id: string): Promise<void>;
  /** Deletes email captures for an address (data request). */
  deleteEmailCaptures(email: string): Promise<void>;

  saveLoginToken(tokenHash: string, email: string, expiresAt: string, signup: SignupMeta | null): Promise<void>;
  /** Single use: returns the token's email (and signup details) and deletes it if valid. */
  consumeLoginToken(tokenHash: string): Promise<{ email: string; signup: SignupMeta | null } | null>;

  createSurvey(s: Omit<Survey, "id" | "openedAt" | "closedAt" | "finalResult" | "responseCount">): Promise<Survey>;
  getSurvey(id: string): Promise<Survey | null>;
  getSurveyBySlug(slug: string): Promise<Survey | null>;
  listSurveys(ownerId: string): Promise<Survey[]>;
  closeSurvey(id: string, finalResult: Result | null): Promise<void>;
}

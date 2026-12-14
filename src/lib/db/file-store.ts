/**
 * Local development store: one JSON file under .data/. Used automatically when
 * Supabase isn't configured. Single-process only; not for production.
 */
import { promises as fs } from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import type {
  Account,
  EmailCapture,
  SignupMeta,
  NewResponse,
  Store,
  StoredResponse,
  SubmitOutcome,
  Survey,
} from "./types";

interface Data {
  responses: StoredResponse[];
  accounts: Account[];
  surveys: Omit<Survey, "responseCount">[];
  emails: (EmailCapture & { createdAt: string })[];
  tokens: { hash: string; email: string; expiresAt: string; signup: SignupMeta | null }[];
}

const FILE = path.join(process.cwd(), ".data", "db.json");
const empty = (): Data => ({ responses: [], accounts: [], surveys: [], emails: [], tokens: [] });

let queue: Promise<unknown> = Promise.resolve();

async function read(): Promise<Data> {
  try {
    return { ...empty(), ...JSON.parse(await fs.readFile(FILE, "utf8")) };
  } catch {
    return empty();
  }
}

async function write(d: Data) {
  await fs.mkdir(path.dirname(FILE), { recursive: true });
  const tmp = `${FILE}.${process.pid}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(d, null, 2));
  await fs.rename(tmp, FILE);
}

/** Serialise read-modify-write so concurrent requests can't lose updates. */
function tx<T>(fn: (d: Data) => T | Promise<T>): Promise<T> {
  const run = queue.then(async () => {
    const d = await read();
    const out = await fn(d);
    await write(d);
    return out;
  });
  queue = run.catch(() => undefined);
  return run;
}

const now = () => new Date().toISOString();

function withCount(d: Data, s: Omit<Survey, "responseCount">): Survey {
  return { ...s, responseCount: d.responses.filter((r) => r.surveyId === s.id).length };
}

export const fileStore: Store = {
  async createResponse(r: NewResponse) {
    return tx((d) => {
      const row: StoredResponse = { ...r, id: randomUUID(), createdAt: now() };
      d.responses.push(row);
      return row;
    });
  },
  async getResponse(id) {
    return (await read()).responses.find((r) => r.id === id) ?? null;
  },
  async listResponses(surveyId) {
    return (await read()).responses.filter((r) => r.surveyId === surveyId);
  },
  async submitTeamResponse(slug, r, cap): Promise<SubmitOutcome> {
    return tx((d) => {
      const s = d.surveys.find((x) => x.slug === slug);
      if (!s) return "missing";
      if (s.status !== "open") return "closed";
      const count = d.responses.filter((x) => x.surveyId === s.id).length;
      if (count >= cap) return "full";
      d.responses.push({ ...r, surveyId: s.id, id: randomUUID(), createdAt: now() });
      return "ok";
    });
  },

  async addEmailCapture(c) {
    await tx((d) => {
      d.emails.push({ ...c, createdAt: now() });
    });
  },
  async hasEmailCapture(responseId) {
    return (await read()).emails.some((e) => e.responseId === responseId);
  },

  async getAccount(id) {
    return (await read()).accounts.find((a) => a.id === id) ?? null;
  },
  async getAccountByEmail(email) {
    return (await read()).accounts.find((a) => a.email === email.toLowerCase()) ?? null;
  },
  async createAccount(a) {
    return tx((d) => {
      const row: Account = { ...a, email: a.email.toLowerCase(), id: randomUUID(), createdAt: now() };
      d.accounts.push(row);
      return row;
    });
  },
  async deleteAccount(id) {
    await tx((d) => {
      const surveyIds = new Set(d.surveys.filter((s) => s.ownerId === id).map((s) => s.id));
      const email = d.accounts.find((a) => a.id === id)?.email;
      d.responses = d.responses.filter((r) => !r.surveyId || !surveyIds.has(r.surveyId));
      d.surveys = d.surveys.filter((s) => s.ownerId !== id);
      d.accounts = d.accounts.filter((a) => a.id !== id);
      if (email) d.emails = d.emails.filter((e) => e.email !== email);
    });
  },
  async deleteEmailCaptures(email) {
    await tx((d) => {
      d.emails = d.emails.filter((e) => e.email !== email.toLowerCase());
    });
  },

  async saveLoginToken(hash, email, expiresAt, signup) {
    await tx((d) => {
      d.tokens = d.tokens.filter((t) => t.expiresAt > now());
      d.tokens.push({ hash, email: email.toLowerCase(), expiresAt, signup });
    });
  },
  async consumeLoginToken(hash) {
    return tx((d) => {
      const t = d.tokens.find((x) => x.hash === hash);
      d.tokens = d.tokens.filter((x) => x.hash !== hash);
      return t && t.expiresAt > now() ? { email: t.email, signup: t.signup ?? null } : null;
    });
  },

  async createSurvey(s) {
    return tx((d) => {
      const row = { ...s, id: randomUUID(), openedAt: now(), closedAt: null, finalResult: null };
      d.surveys.push(row);
      return withCount(d, row);
    });
  },
  async getSurvey(id) {
    const d = await read();
    const s = d.surveys.find((x) => x.id === id);
    return s ? withCount(d, s) : null;
  },
  async getSurveyBySlug(slug) {
    const d = await read();
    const s = d.surveys.find((x) => x.slug === slug);
    return s ? withCount(d, s) : null;
  },
  async listSurveys(ownerId) {
    const d = await read();
    return d.surveys
      .filter((s) => s.ownerId === ownerId)
      .sort((a, b) => b.round - a.round)
      .map((s) => withCount(d, s));
  },
  async closeSurvey(id, finalResult) {
    await tx((d) => {
      const s = d.surveys.find((x) => x.id === id);
      if (s && s.status === "open") {
        s.status = "closed";
        s.closedAt = now();
        s.finalResult = finalResult;
      }
    });
  },
};

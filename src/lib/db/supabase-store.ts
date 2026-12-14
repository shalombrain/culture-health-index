/**
 * Production store on Supabase Postgres. Server-only: uses the service-role
 * key, never exposed to the browser. Schema: supabase/migrations.
 */
import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type {
  Account,
  NewResponse,
  SignupMeta,
  Store,
  StoredResponse,
  SubmitOutcome,
  Survey,
} from "./types";

let client: SupabaseClient | null = null;
function db(): SupabaseClient {
  if (!client) {
    client = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return client;
}

function check<T>(res: { data: T; error: { message: string } | null }): T {
  if (res.error) throw new Error(res.error.message);
  return res.data;
}

/* eslint-disable @typescript-eslint/no-explicit-any */
const toResponse = (r: any): StoredResponse => ({
  id: r.id,
  surveyId: r.survey_id,
  mode: r.mode,
  role: r.role,
  company: r.company,
  answers: r.answers,
  comments: r.comments ?? {},
  configVersion: r.config_version,
  createdAt: r.created_at,
});

const toAccount = (a: any): Account => ({
  id: a.id,
  email: a.email,
  name: a.name,
  company: a.company,
  newsletterConsent: a.newsletter_consent,
  createdAt: a.created_at,
});

const SURVEY_COLS = "*, responses(count)";
const toSurvey = (s: any): Survey => ({
  id: s.id,
  ownerId: s.owner_id,
  slug: s.slug,
  company: s.company,
  teamSize: s.team_size,
  round: s.round,
  status: s.status,
  openedAt: s.opened_at,
  closedAt: s.closed_at,
  finalResult: s.final_result,
  responseCount: s.responses?.[0]?.count ?? 0,
});
/* eslint-enable @typescript-eslint/no-explicit-any */

export const supabaseStore: Store = {
  async createResponse(r: NewResponse) {
    const row = check(
      await db()
        .from("responses")
        .insert({
          survey_id: r.surveyId,
          mode: r.mode,
          role: r.role,
          company: r.company,
          answers: r.answers,
          comments: r.comments,
          config_version: r.configVersion,
        })
        .select()
        .single(),
    );
    return toResponse(row);
  },
  async getResponse(id) {
    const row = check(await db().from("responses").select().eq("id", id).maybeSingle());
    return row ? toResponse(row) : null;
  },
  async listResponses(surveyId) {
    const rows = check(await db().from("responses").select().eq("survey_id", surveyId));
    return (rows ?? []).map(toResponse);
  },
  async submitTeamResponse(slug, r, cap) {
    const out = check(
      await db().rpc("submit_team_response", {
        p_slug: slug,
        p_role: r.role,
        p_answers: r.answers,
        p_comments: r.comments,
        p_config_version: r.configVersion,
        p_cap: cap,
      }),
    );
    return out as SubmitOutcome;
  },

  async addEmailCapture(c) {
    check(
      await db().from("email_captures").insert({
        email: c.email.toLowerCase(),
        source: c.source,
        consent: c.consent,
        response_id: c.responseId,
        survey_id: c.surveyId,
      }),
    );
  },
  async hasEmailCapture(responseId) {
    const res = await db()
      .from("email_captures")
      .select("id", { count: "exact", head: true })
      .eq("response_id", responseId);
    if (res.error) throw new Error(res.error.message);
    return (res.count ?? 0) > 0;
  },

  async getAccount(id) {
    const row = check(await db().from("accounts").select().eq("id", id).maybeSingle());
    return row ? toAccount(row) : null;
  },
  async getAccountByEmail(email) {
    const row = check(
      await db().from("accounts").select().eq("email", email.toLowerCase()).maybeSingle(),
    );
    return row ? toAccount(row) : null;
  },
  async createAccount(a) {
    const row = check(
      await db()
        .from("accounts")
        .insert({
          email: a.email.toLowerCase(),
          name: a.name,
          company: a.company,
          newsletter_consent: a.newsletterConsent,
        })
        .select()
        .single(),
    );
    return toAccount(row);
  },
  async deleteAccount(id) {
    const acct = await this.getAccount(id);
    check(await db().from("accounts").delete().eq("id", id)); // cascades surveys → responses
    if (acct) await this.deleteEmailCaptures(acct.email);
  },
  async deleteEmailCaptures(email) {
    check(await db().from("email_captures").delete().ilike("email", email.toLowerCase()));
  },

  async saveLoginToken(hash, email, expiresAt, signup) {
    check(
      await db()
        .from("login_tokens")
        .insert({ hash, email: email.toLowerCase(), expires_at: expiresAt, signup }),
    );
  },
  async consumeLoginToken(hash) {
    const rows = check(await db().rpc("consume_login_token", { p_hash: hash })) as
      | { email: string; signup: SignupMeta | null }[]
      | null;
    return rows?.[0] ?? null;
  },

  async createSurvey(s) {
    const row = check(
      await db()
        .from("surveys")
        .insert({
          owner_id: s.ownerId,
          slug: s.slug,
          company: s.company,
          team_size: s.teamSize,
          round: s.round,
          status: s.status,
        })
        .select(SURVEY_COLS)
        .single(),
    );
    return toSurvey(row);
  },
  async getSurvey(id) {
    const row = check(await db().from("surveys").select(SURVEY_COLS).eq("id", id).maybeSingle());
    return row ? toSurvey(row) : null;
  },
  async getSurveyBySlug(slug) {
    const row = check(
      await db().from("surveys").select(SURVEY_COLS).eq("slug", slug).maybeSingle(),
    );
    return row ? toSurvey(row) : null;
  },
  async listSurveys(ownerId) {
    const rows = check(
      await db()
        .from("surveys")
        .select(SURVEY_COLS)
        .eq("owner_id", ownerId)
        .order("round", { ascending: false }),
    );
    return (rows ?? []).map(toSurvey);
  },
  async closeSurvey(id, finalResult) {
    check(
      await db()
        .from("surveys")
        .update({ status: "closed", closed_at: new Date().toISOString(), final_result: finalResult })
        .eq("id", id)
        .eq("status", "open"),
    );
  },
};

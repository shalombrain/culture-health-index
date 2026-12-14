"use server";

import { guarded } from "@/lib/guarded";
import { redirect } from "next/navigation";
import { assessment } from "@/config/assessment";
import { store } from "@/lib/db";
import { cleanEmail, cleanText } from "@/lib/assessment/validate";
import { endSession, hashToken, LINK_TTL_MS, newToken, startSession } from "@/lib/auth/session";
import { escapeHtml, layout, sendMail } from "@/lib/email";
import { env } from "@/lib/env";
import { subscribeQuietly } from "@/lib/newsletter";

export type FormState = { error?: string; sentTo?: string } | undefined;

async function sendLink(email: string, signup: { name: string; company: string; newsletterConsent: boolean } | null) {
  const token = newToken();
  await store.saveLoginToken(
    hashToken(token),
    email,
    new Date(Date.now() + LINK_TTL_MS).toISOString(),
    signup,
  );
  const url = `${env.siteUrl}/auth/verify?token=${encodeURIComponent(token)}`;
  const { productName } = assessment.brand;
  const verb = signup ? "Confirm your email" : "Sign in";
  await sendMail({
    to: email,
    subject: `${verb} · ${productName}`,
    text: `${verb} to ${productName}:\n\n${url}\n\nThis link works once and expires in 30 minutes. If you didn't ask for it, ignore this email.`,
    html: layout(`
      <h1 style="font-family:Georgia,serif;font-weight:400;font-size:28px;margin:0 0 16px">${verb}</h1>
      <p style="font-size:15px;line-height:1.6">Click below to ${signup ? "confirm your email and open your dashboard" : "sign in to your dashboard"}.</p>
      <p style="margin:28px 0"><a href="${url}" style="background:#1F1D1A;color:#F4F0EA;padding:12px 22px;border-radius:999px;text-decoration:none;font-size:15px">${escapeHtml(verb)}</a></p>
      <p style="font-size:13px;color:#7A736A">This link works once and expires in 30 minutes. If you didn't ask for it, ignore this email.</p>`),
  });
}

export async function requestSignup(_prev: FormState, form: FormData): Promise<FormState> {
  return guarded("signup", () => requestSignupImpl(_prev, form), () => ({ error: "We couldn't send your link just now. Please try again in a minute." }));
}

async function requestSignupImpl(_prev: FormState, form: FormData): Promise<FormState> {
  const email = cleanEmail(form.get("email"));
  const name = cleanText(form.get("name"), 80);
  const company = cleanText(form.get("company"), 80);
  if (!name) return { error: "Please enter your name." };
  if (!company) return { error: "Please enter your company." };
  if (!email) return { error: "Please enter a valid email address." };

  const existing = await store.getAccountByEmail(email);
  // An existing account just gets a sign-in link; don't reveal whether it existed.
  await sendLink(
    email,
    existing ? null : { name, company, newsletterConsent: form.get("consent") === "on" },
  );
  return { sentTo: email };
}

export async function requestLogin(_prev: FormState, form: FormData): Promise<FormState> {
  return guarded("login", () => requestLoginImpl(_prev, form), () => ({ error: "We couldn't send your link just now. Please try again in a minute." }));
}

async function requestLoginImpl(_prev: FormState, form: FormData): Promise<FormState> {
  const email = cleanEmail(form.get("email"));
  if (!email) return { error: "Please enter a valid email address." };
  const existing = await store.getAccountByEmail(email);
  if (existing) {
    await sendLink(email, null);
  } else {
    await sendMail({
      to: email,
      subject: `Sign in · ${assessment.brand.productName}`,
      text: `There's no team account for this email yet. Set one up here: ${env.siteUrl}/signup`,
      html: layout(
        `<p style="font-size:15px;line-height:1.6">There&rsquo;s no team account for this email yet. <a href="${env.siteUrl}/signup">Set one up here</a>.</p>`,
      ),
    });
  }
  return { sentTo: email };
}

/** Called from the verify page's button (POST), so email scanners can't burn the link. */
export async function verifyLink(form: FormData): Promise<void> {
  return guarded("verify link", () => verifyLinkImpl(form), () => redirect("/login?error=server"));
}

async function verifyLinkImpl(form: FormData): Promise<void> {
  const token = form.get("token");
  if (typeof token !== "string" || !token) redirect("/login?error=invalid");
  const consumed = await store.consumeLoginToken(hashToken(token));
  if (!consumed) redirect("/login?error=expired");

  let account = await store.getAccountByEmail(consumed.email);
  if (!account) {
    if (!consumed.signup) redirect("/signup");
    account = await store.createAccount({
      email: consumed.email,
      name: consumed.signup.name,
      company: consumed.signup.company,
      newsletterConsent: consumed.signup.newsletterConsent,
    });
    await store.addEmailCapture({
      email: account.email,
      source: "signup",
      consent: account.newsletterConsent,
      responseId: null,
      surveyId: null,
    });
    if (account.newsletterConsent) await subscribeQuietly(account.email, ["chi-team-account"]);
  }
  await startSession(account.id);
  redirect("/dashboard");
}

export async function signOut(): Promise<void> {
  await endSession();
  redirect("/");
}

"use client";

import { useActionState } from "react";
import type { FormState } from "@/app/actions/auth";

export function AuthForm({
  action,
  mode,
}: {
  action: (prev: FormState, form: FormData) => Promise<FormState>;
  mode: "signup" | "login";
}) {
  const [state, formAction, pending] = useActionState(action, undefined);

  if (state?.sentTo) {
    return (
      <div className="card p-8">
        <h2 className="text-3xl">Check your email</h2>
        <p className="mt-3 leading-relaxed text-ink-2">
          We&rsquo;ve sent a link to <strong>{state.sentTo}</strong>. It works once and expires in 30
          minutes. No password needed.
        </p>
      </div>
    );
  }

  return (
    <form action={formAction} className="card space-y-5 p-8">
      {mode === "signup" && (
        <>
          <div>
            <label htmlFor="name" className="label">
              Your name
            </label>
            <input id="name" name="name" required maxLength={80} autoComplete="name" className="field" />
          </div>
          <div>
            <label htmlFor="company" className="label">
              Company
            </label>
            <input id="company" name="company" required maxLength={80} autoComplete="organization" className="field" />
          </div>
        </>
      )}
      <div>
        <label htmlFor="email" className="label">
          Work email
        </label>
        <input id="email" name="email" type="email" required autoComplete="email" className="field" />
      </div>
      {mode === "signup" && (
        <label className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed text-ink-2">
          <input type="checkbox" name="consent" className="mt-1 h-4 w-4 accent-ink" />
          <span>Also send me the newsletter about building healthier cultures. Unsubscribe any time.</span>
        </label>
      )}
      {state?.error && (
        <p role="alert" className="text-sm text-critical">
          {state.error}
        </p>
      )}
      <button type="submit" disabled={pending} className="btn-primary w-full">
        {pending ? "Sending…" : mode === "signup" ? "Email me a link" : "Email me a sign-in link"}
      </button>
    </form>
  );
}

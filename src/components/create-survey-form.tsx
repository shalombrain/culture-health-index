"use client";

import { useActionState } from "react";
import { createSurvey } from "@/app/actions/survey";
import { assessment } from "@/config/assessment";

export function CreateSurveyForm({ round }: { round: number }) {
  const [state, action, pending] = useActionState(createSurvey, undefined);
  const { minTeamResponses: min, maxTeamResponses: max, brand } = assessment;
  return (
    <form action={action} className="card p-8">
      <p className="eyebrow">{round === 1 ? "Get started" : `Round ${round}`}</p>
      <h2 className="mt-3 text-3xl">{round === 1 ? "Create your team survey" : "Start a new round"}</h2>
      <p className="mt-2 max-w-xl text-ink-2">
        How many people are in the team you&rsquo;ll share it with? We only use this to show
        participation, for example &ldquo;12 of 18 people answered&rdquo;. Results appear once
        everyone has answered or you close the survey. Teams of {min} to {max} people.
      </p>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="sm:w-48">
          <label htmlFor="teamSize" className="label">
            Team size
          </label>
          <input
            id="teamSize"
            name="teamSize"
            type="number"
            min={1}
            required
            inputMode="numeric"
            className="field"
          />
        </div>
        <button type="submit" disabled={pending} className="btn-primary">
          {pending ? "Creating…" : "Create survey link"}
        </button>
      </div>
      {state?.error && (
        <div role="alert" className="mt-4 text-sm text-critical">
          <p>{state.error}</p>
          {state.tooLarge && (
            <p className="mt-2 text-ink-2">
              For a larger team, we run a facilitated culture survey.{" "}
              <a href={brand.bookingUrl} target="_blank" rel="noopener" className="font-medium text-ink underline">
                Talk to {brand.preparedBy}&rsquo;s team
              </a>{" "}
              or email{" "}
              <a href={`mailto:${brand.contactEmail}`} className="font-medium text-ink underline">
                {brand.contactEmail}
              </a>
              .
            </p>
          )}
        </div>
      )}
    </form>
  );
}

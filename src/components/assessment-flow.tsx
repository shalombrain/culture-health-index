"use client";

import { useEffect, useRef, useState } from "react";
import type { PublicQuestion } from "@/lib/assessment/public";

export interface FlowValue {
  answers: Record<string, string>;
  comments: Record<string, string>;
}

/**
 * One question per screen, progress, back button, one required option and an
 * optional comment. Progress is kept in sessionStorage so a reload doesn't
 * lose answers.
 */
export function AssessmentFlow({
  questions,
  storageKey,
  intro,
  submitLabel,
  onSubmit,
  onExit,
}: {
  questions: PublicQuestion[];
  storageKey: string;
  intro?: string;
  submitLabel: string;
  onSubmit: (value: FlowValue) => Promise<string | void>;
  onExit?: () => void;
}) {
  const [step, setStep] = useState(0);
  const [value, setValue] = useState<FlowValue>({ answers: {}, comments: {} });
  const [showComment, setShowComment] = useState<Record<string, boolean>>({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  // Restore saved progress once.
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved) as FlowValue & { step: number };
        // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time restore from storage
        setValue({ answers: parsed.answers ?? {}, comments: parsed.comments ?? {} });
        setStep(Math.min(parsed.step ?? 0, questions.length - 1));
      }
    } catch {}
  }, [storageKey, questions.length]);

  useEffect(() => {
    try {
      sessionStorage.setItem(storageKey, JSON.stringify({ ...value, step }));
    } catch {}
  }, [storageKey, value, step]);

  useEffect(() => {
    headingRef.current?.focus();
  }, [step]);

  const q = questions[step];
  const chosen = value.answers[q.id];
  const comment = value.comments[q.id] ?? "";
  const isLast = step === questions.length - 1;
  const commentOpen = showComment[q.id] || comment.length > 0;

  function choose(optionId: string) {
    setValue((v) => ({ ...v, answers: { ...v.answers, [q.id]: optionId } }));
  }

  async function next() {
    if (!chosen) return;
    if (!isLast) {
      setStep((s) => s + 1);
      window.scrollTo({ top: 0 });
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const err = await onSubmit(value);
      if (err) {
        setError(err);
        setSubmitting(false);
      } else {
        sessionStorage.removeItem(storageKey);
      }
    } catch {
      setError("Something went wrong. Please try again.");
      setSubmitting(false);
    }
  }

  function back() {
    if (step === 0) onExit?.();
    else setStep((s) => s - 1);
  }

  return (
    <div className="mx-auto w-full max-w-2xl px-6 pb-24 pt-6">
      {/* Progress */}
      <div className="flex items-center justify-between text-sm text-muted">
        <span>
          {step + 1} of {questions.length}
        </span>
        <span>{q.pillar}</span>
      </div>
      <div className="mt-3 h-1 overflow-hidden rounded-full bg-line" aria-hidden>
        <div
          className="h-full rounded-full bg-ink transition-[width] duration-300"
          style={{ width: `${((step + (chosen ? 1 : 0)) / questions.length) * 100}%` }}
        />
      </div>

      {step === 0 && intro && <p className="mt-8 text-sm leading-relaxed text-muted">{intro}</p>}

      <h1
        ref={headingRef}
        tabIndex={-1}
        className="mt-8 text-3xl leading-snug outline-none sm:text-[2.1rem]"
      >
        {q.prompt}
      </h1>

      <fieldset className="mt-8 space-y-3">
        <legend className="sr-only">Choose one answer</legend>
        {q.options.map((o) => {
          const selected = chosen === o.id;
          return (
            <label
              key={o.id}
              className={`flex cursor-pointer items-start gap-4 rounded-2xl border px-5 py-4 text-[15.5px] leading-relaxed transition-colors ${
                selected
                  ? "border-ink bg-ink text-paper"
                  : "border-line bg-white/60 hover:border-ink/50"
              }`}
            >
              <input
                type="radio"
                name={q.id}
                value={o.id}
                checked={selected}
                onChange={() => choose(o.id)}
                className="sr-only"
              />
              <span
                aria-hidden
                className={`mt-1 grid h-4 w-4 shrink-0 place-items-center rounded-full border ${
                  selected ? "border-paper" : "border-ink/40"
                }`}
              >
                {selected && <span className="h-2 w-2 rounded-full bg-paper" />}
              </span>
              <span>{o.text}</span>
            </label>
          );
        })}
      </fieldset>

      <div className="mt-6">
        {commentOpen ? (
          <>
            <label htmlFor={`c-${q.id}`} className="label">
              Anything to add? <span className="font-normal text-muted">(optional, never scored)</span>
            </label>
            <textarea
              id={`c-${q.id}`}
              rows={3}
              maxLength={1000}
              autoFocus={showComment[q.id] && comment.length === 0}
              value={comment}
              onChange={(e) =>
                setValue((v) => ({ ...v, comments: { ...v.comments, [q.id]: e.target.value } }))
              }
              className="field resize-y"
              placeholder="A short example or context"
            />
          </>
        ) : (
          <button
            type="button"
            onClick={() => setShowComment((s) => ({ ...s, [q.id]: true }))}
            className="text-sm text-muted underline decoration-line underline-offset-4 hover:text-ink"
          >
            + Add a comment
          </button>
        )}
      </div>

      {error && (
        <p role="alert" className="mt-6 text-sm text-critical">
          {error}
        </p>
      )}

      <div className="mt-10 flex items-center justify-between">
        <button
          type="button"
          onClick={back}
          disabled={step === 0 && !onExit}
          className="btn-secondary"
        >
          Back
        </button>
        <button type="button" onClick={next} disabled={!chosen || submitting} className="btn-primary">
          {submitting ? "Working…" : isLast ? submitLabel : "Next"}
        </button>
      </div>
    </div>
  );
}

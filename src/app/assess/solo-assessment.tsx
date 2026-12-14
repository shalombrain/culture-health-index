"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { PublicQuestion } from "@/lib/assessment/public";
import type { Role, RoleText } from "@/lib/config/types";
import { AssessmentFlow } from "@/components/assessment-flow";
import { submitSolo } from "@/app/actions/solo";

const ROLE_CHOICES: { role: Role; title: string; body: string }[] = [
  {
    role: "employer",
    title: "I lead or run the company",
    body: "Founder, CEO, executive or HR lead. Questions ask what you see across your team.",
  },
  {
    role: "employee",
    title: "I work at the company",
    body: "Questions ask about your own day-to-day experience.",
  },
];

export function SoloAssessment({
  questions,
  intro,
}: {
  questions: Record<Role, PublicQuestion[]>;
  intro: RoleText;
}) {
  const router = useRouter();
  const [role, setRole] = useState<Role | null>(null);
  const [company, setCompany] = useState("");
  const [started, setStarted] = useState(false);

  const filled = useMemo(() => {
    if (!role) return [];
    const name = company.trim() || "the company";
    const sub = (s: string) => s.replaceAll("{company}", name);
    return questions[role].map((q) => ({
      ...q,
      prompt: sub(q.prompt),
      options: q.options.map((o) => ({ ...o, text: sub(o.text) })),
    }));
  }, [role, company, questions]);

  if (started && role) {
    return (
      <AssessmentFlow
        questions={filled}
        storageKey={`chi:solo:${role}`}
        intro={intro[role]}
        submitLabel="See my result"
        onExit={() => setStarted(false)}
        onSubmit={async (v) => {
          const res = await submitSolo({ role, company, ...v });
          if ("error" in res) return res.error;
          router.push(`/result/${res.id}`);
        }}
      />
    );
  }

  return (
    <div className="mx-auto w-full max-w-2xl px-6 pb-24 pt-6">
      <p className="eyebrow">Before you start</p>
      <h1 className="mt-4 text-4xl leading-tight">How are you answering?</h1>
      <p className="mt-3 text-ink-2">The questions are worded for your point of view. Scoring is the same.</p>

      <div className="mt-8 grid gap-3" role="radiogroup" aria-label="Your role">
        {ROLE_CHOICES.map((c) => {
          const selected = role === c.role;
          return (
            <button
              key={c.role}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => setRole(c.role)}
              className={`rounded-2xl border px-6 py-5 text-left transition-colors ${
                selected ? "border-ink bg-ink text-paper" : "border-line bg-white/60 hover:border-ink/50"
              }`}
            >
              <span className="serif block text-xl">{c.title}</span>
              <span className={`mt-1 block text-sm ${selected ? "text-paper/70" : "text-muted"}`}>
                {c.body}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-8">
        <label htmlFor="company" className="label">
          Company name <span className="font-normal text-muted">(optional)</span>
        </label>
        <input
          id="company"
          className="field"
          maxLength={80}
          value={company}
          onChange={(e) => setCompany(e.target.value)}
          placeholder="Used to personalise the questions and your report"
          autoComplete="organization"
        />
      </div>

      <button
        type="button"
        disabled={!role}
        onClick={() => setStarted(true)}
        className="btn-primary mt-10 w-full sm:w-auto"
      >
        Start · 12 questions
      </button>
    </div>
  );
}

import { assessment } from "@/config/assessment";
import { PILLAR_IDS } from "@/lib/config/types";
import { pillarName, withCompany } from "@/lib/content";
import type { QuestionSpread } from "@/lib/scoring";
import type { CommentGroup } from "@/lib/survey-view";

/** Per-question option counts, grouped by pillar, plus where answers disagree most. */
export function SpreadView({ spread, company }: { spread: QuestionSpread[]; company: string }) {
  const questions = new Map(assessment.questions.map((q) => [q.id, q]));
  const contested = [...spread]
    .filter((s) => s.total > 0)
    .sort((a, b) => b.disagreement - a.disagreement)
    .slice(0, 3);

  return (
    <section className="mt-14">
      <p className="eyebrow">The spread of answers</p>
      <h2 className="mt-3 text-3xl">How people answered</h2>
      <p className="mt-2 max-w-2xl text-ink-2">
        Counts only. Individual answer sets are never shown.
      </p>

      <div className="mt-8 rounded-2xl bg-paper-2 p-6">
        <p className="font-medium">Where answers disagree most</p>
        <p className="mt-1 text-sm text-muted">
          Split answers usually mean people experience this differently depending on team or manager.
        </p>
        <ol className="mt-4 space-y-2">
          {contested.map((s) => (
            <li key={s.questionId} className="flex gap-3 text-[15px]">
              <span className="w-8 shrink-0 text-muted">{s.questionId}</span>
              <span>{withCompany(questions.get(s.questionId)!.prompt.employee, company)}</span>
            </li>
          ))}
        </ol>
      </div>

      <div className="mt-8 space-y-10">
        {PILLAR_IDS.map((p) => (
          <div key={p}>
            <h3 className="text-2xl">{pillarName(assessment, p)}</h3>
            <div className="mt-4 grid gap-4 lg:grid-cols-3">
              {spread
                .filter((s) => s.pillar === p)
                .map((s) => {
                  const q = questions.get(s.questionId)!;
                  return (
                    <article key={s.questionId} className="card p-5">
                      <p className="text-xs text-muted">
                        {s.questionId} · {s.healthy} of {s.total} healthy
                      </p>
                      <p className="mt-2 text-[15px] font-medium leading-snug">
                        {withCompany(q.prompt.employee, company)}
                      </p>
                      <ul className="mt-4 space-y-3">
                        {q.options.map((o) => {
                          const count = s.counts[o.id] ?? 0;
                          const pct = s.total ? (count / s.total) * 100 : 0;
                          return (
                            <li key={o.id}>
                              <div className="flex items-start justify-between gap-3 text-[13px] leading-snug">
                                <span className="text-ink-2">{withCompany(o.text.employee, company)}</span>
                                <span className="shrink-0 font-medium tabular-nums">
                                  {count} {count === 1 ? "person" : "people"}
                                </span>
                              </div>
                              <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-line">
                                <div
                                  className={`h-full rounded-full ${o.healthy ? "bg-great" : "bg-critical/70"}`}
                                  style={{ width: `${pct}%` }}
                                />
                              </div>
                              <span className="sr-only">{o.healthy ? "Healthy answer" : "Not healthy answer"}</span>
                            </li>
                          );
                        })}
                      </ul>
                    </article>
                  );
                })}
            </div>
          </div>
        ))}
      </div>
      <p className="mt-4 flex items-center gap-4 text-xs text-muted">
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-4 rounded-full bg-great" /> Healthy answer
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-4 rounded-full bg-critical/70" /> Not healthy
        </span>
      </p>
    </section>
  );
}

export function CommentsView({ groups }: { groups: CommentGroup[] }) {
  return (
    <section className="mt-14">
      <p className="eyebrow">In their words</p>
      <h2 className="mt-3 text-3xl">Comments</h2>
      <p className="mt-2 max-w-2xl text-ink-2">
        Optional comments, unattributed and grouped by question. The order is mixed so it can&rsquo;t
        be matched to when people answered.
      </p>
      {groups.length === 0 ? (
        <p className="card mt-6 p-6 text-muted">No one has left a comment yet.</p>
      ) : (
        <div className="mt-6 space-y-6">
          {groups.map((g) => (
            <div key={g.questionId} className="card p-6">
              <p className="text-xs text-muted">{g.questionId}</p>
              <p className="mt-1 font-medium">{g.prompt}</p>
              <ul className="mt-4 space-y-3">
                {g.comments.map((c, i) => (
                  <li key={i} className="border-l-2 border-line pl-4 leading-relaxed text-ink-2">
                    &ldquo;{c}&rdquo;
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

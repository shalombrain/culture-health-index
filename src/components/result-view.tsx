import { assessment } from "@/config/assessment";
import { PILLAR_IDS } from "@/lib/config/types";
import { filledPillarBlock, healthyLine, peopleLine, pillarName } from "@/lib/content";
import { formatPercent, type Result } from "@/lib/scoring";

const CONDITION_CLASS: Record<string, string> = {
  Great: "bg-great",
  Good: "bg-good",
  Fair: "bg-fair",
  Weak: "bg-weak",
  Critical: "bg-critical",
};

/** Colour plus the word, never colour alone. */
export function ConditionTag({ condition, dark }: { condition: string; dark?: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${
        dark ? "bg-paper/10 text-paper" : "bg-ink/5 text-ink"
      }`}
    >
      <span className={`h-2 w-2 rounded-full ${CONDITION_CLASS[condition]}`} aria-hidden />
      {condition}
    </span>
  );
}

export function ArchetypeScale({ rank }: { rank: number }) {
  const ranked = [...assessment.archetypes].sort((a, b) => a.rank - b.rank);
  return (
    <div>
      <ol className="grid grid-cols-10 gap-1" aria-label={`Position ${rank} of 10, 1 is healthiest`}>
        {ranked.map((a) => (
          <li
            key={a.id}
            title={`${a.rank}. ${a.name}`}
            className={`h-2.5 rounded-full ${a.rank === rank ? "bg-paper" : "bg-paper/15"}`}
          />
        ))}
      </ol>
      <div className="mt-2 flex justify-between text-xs text-paper/50">
        <span>1 · Healthiest</span>
        <span>10 · Most toxic</span>
      </div>
    </div>
  );
}

export function ResultView({
  result,
  company,
  status,
  participation,
  actions,
}: {
  result: Result;
  company?: string | null;
  /** Team only. */
  status?: "Provisional" | "Final";
  participation?: { responses: number; teamSize: number };
  actions?: React.ReactNode;
}) {
  const a = result.archetype;
  const team = result.respondents > 1 || status !== undefined;

  return (
    <div>
      {/* Archetype hero (dark, like the report's data pages) */}
      <section className="rounded-3xl bg-night px-6 py-10 text-paper sm:px-12 sm:py-14">
        <div className="flex flex-wrap items-center gap-3 text-sm text-paper/60">
          <span>{company ? `${company} · ` : ""}Culture archetype</span>
          {status && (
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                status === "Final" ? "bg-paper text-ink" : "border border-paper/30 text-paper"
              }`}
            >
              {status}
            </span>
          )}
        </div>
        <h1 className="mt-4 text-5xl leading-[1.05] sm:text-6xl">{a.name}</h1>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-paper/80">{a.summary}</p>

        <div className="mt-10 grid gap-10 sm:grid-cols-[1fr_auto] sm:items-end">
          <div>
            <p className="mb-3 text-sm text-paper/60">
              {a.rank} of 10 on the healthy-to-toxic scale
            </p>
            <ArchetypeScale rank={a.rank} />
          </div>
          <div className="sm:text-right">
            <p className="text-sm text-paper/60">Overall score</p>
            <p className="serif text-6xl">{formatPercent(result.percent)}</p>
            <div className="mt-1">
              <ConditionTag condition={result.condition} dark />
            </div>
          </div>
        </div>

        {/* Why this archetype */}
        <div className="mt-10 border-t border-paper/10 pt-6">
          <p className="text-sm text-paper/60">
            Why this archetype: each pillar counts as High at {assessment.highThreshold}% or more.
            {!result.directMatch && " Your exact pattern is closest to this archetype."}
          </p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {PILLAR_IDS.map((p) => {
              const r = result.pillars[p];
              return (
                <li
                  key={p}
                  className={`rounded-full px-3 py-1 text-sm ${
                    r.level === "High" ? "bg-paper text-ink" : "border border-paper/25 text-paper/80"
                  }`}
                >
                  {pillarName(assessment, p)}: {r.level}
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {participation && (
        <p className="mt-4 text-sm text-muted">
          Based on {participation.responses} of {participation.teamSize}{" "}
          {participation.teamSize === 1 ? "person" : "people"} (
          {formatPercent((participation.responses * 100) / Math.max(participation.teamSize, 1))}{" "}
          participation).{" "}
          {participation.responses / Math.max(participation.teamSize, 1) < 0.5 &&
            "Fewer than half the team has answered, so read this as an early signal."}
        </p>
      )}

      {/* What it means */}
      <section className="mt-14 grid gap-10 sm:grid-cols-[2fr_1fr]">
        <div>
          <p className="eyebrow">The diagnosis</p>
          <p className="mt-4 text-lg leading-relaxed text-ink-2">{a.description}</p>
        </div>
        <div className="card p-6">
          <p className="eyebrow">You&rsquo;re not alone</p>
          <p className="mt-3 text-sm leading-relaxed text-ink-2">
            Most companies sit somewhere in the middle and drift without knowing it. Knowing your
            pattern is the first step to changing it.
          </p>
        </div>
      </section>

      {/* Pillars */}
      <section className="mt-14">
        <p className="eyebrow">The four pillars</p>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {PILLAR_IDS.map((p) => {
            const r = result.pillars[p];
            const block = filledPillarBlock(assessment, result, p, company ?? "");
            return (
              <article key={p} className="card p-6">
                <div className="flex items-start justify-between gap-4">
                  <h3 className="text-2xl">{pillarName(assessment, p)}</h3>
                  <ConditionTag condition={r.condition} />
                </div>
                <p className="serif mt-4 text-4xl">{formatPercent(r.percent)}</p>
                <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-line" aria-hidden>
                  <div
                    className={`h-full rounded-full ${CONDITION_CLASS[r.condition]}`}
                    style={{ width: `${r.percent}%` }}
                  />
                </div>
                <p className="mt-3 text-sm text-muted">
                  {healthyLine(r)}
                  {team && ` · ${peopleLine(r, result.respondents)}`}
                </p>
                <p className="mt-4 leading-relaxed text-ink-2">{block.diagnosis}</p>
                <p className="mt-4 text-sm font-medium">Try this</p>
                <p className="mt-1 text-sm leading-relaxed text-ink-2">{block.recommendations[0]}</p>
              </article>
            );
          })}
        </div>
      </section>

      {/* Next steps */}
      <section className="mt-14 rounded-3xl bg-paper-2 px-6 py-10 sm:px-12">
        <p className="eyebrow">Next steps</p>
        <ol className="mt-5 space-y-4">
          {a.nextSteps.map((s, i) => (
            <li key={i} className="flex gap-4">
              <span className="serif text-2xl text-muted">{i + 1}</span>
              <span className="pt-1.5 text-lg leading-relaxed">{s}</span>
            </li>
          ))}
        </ol>
        {actions && <div className="mt-10 flex flex-col gap-3 sm:flex-row">{actions}</div>}
      </section>
    </div>
  );
}

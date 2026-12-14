import Link from "next/link";
import { assessment } from "@/config/assessment";
import { DraftBanner, Footer, Header } from "@/components/site-chrome";
import { withCompany } from "@/lib/content";

export default function Landing() {
  const { pillars, archetypes } = assessment;
  const ranked = [...archetypes].sort((a, b) => a.rank - b.rank);

  return (
    <>
      <DraftBanner />
      <Header
        right={
          <>
            <Link href="/signup" className="hidden hover:text-ink sm:inline">
              For teams
            </Link>
            <Link href="/login" className="hover:text-ink">
              Sign in
            </Link>
          </>
        }
      />

      <main className="flex-1">
        {/* Hero */}
        <section className="mx-auto max-w-6xl px-6 pb-20 pt-10 sm:pt-20">
          <p className="eyebrow">Free · 12 questions · about 4 minutes</p>
          <h1 className="mt-5 max-w-4xl text-5xl leading-[1.04] sm:text-7xl">Know where you stand.</h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-ink-2">
            Most companies only learn about their culture after something breaks. Answer 12 questions
            about how work really feels, and see which of 10 culture archetypes your company is
            closest to, what&rsquo;s driving it, and what to do next.
          </p>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <Link href="/assess" className="btn-primary px-8 py-4 text-base">
              Start the assessment
            </Link>
            <Link href="/signup" className="btn-secondary px-8 py-4 text-base">
              Set this up for your team
            </Link>
          </div>
          <p className="mt-4 text-sm text-muted">No sign-up needed to see your result.</p>
        </section>

        {/* Pillars */}
        <section className="bg-night text-paper">
          <div className="mx-auto max-w-6xl px-6 py-20">
            <p className="eyebrow text-paper/50">What it measures</p>
            <h2 className="mt-4 max-w-2xl text-4xl leading-tight">
              Culture can be broken down. Four pillars, three questions each.
            </h2>
            <div className="mt-12 grid gap-px overflow-hidden rounded-2xl bg-paper/10 sm:grid-cols-2">
              {pillars.map((p, i) => (
                <div key={p.id} className="bg-night p-8">
                  <p className="text-sm text-paper/40">0{i + 1}</p>
                  <h3 className="mt-3 text-2xl">{p.name}</h3>
                  <p className="mt-3 leading-relaxed text-paper/70">
                    {withCompany(p.measures.employee, "your company")}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Scale */}
        <section className="mx-auto max-w-6xl px-6 py-20">
          <p className="eyebrow">The result</p>
          <h2 className="mt-4 max-w-2xl text-4xl leading-tight">
            One of 10 archetypes, from healthiest to most toxic.
          </h2>
          <p className="mt-4 max-w-2xl text-ink-2">
            An honest diagnosis, never a death sentence. Every result says where you stand, that
            you&rsquo;re not alone, and what can be done.
          </p>
          <ol className="mt-10 grid gap-2 sm:grid-cols-5">
            {ranked.map((a) => (
              <li key={a.id} className="card flex items-baseline gap-3 px-4 py-3 sm:flex-col sm:gap-1">
                <span className="text-xs text-muted">{a.rank}</span>
                <span className="serif text-[17px] leading-snug">{a.name}</span>
              </li>
            ))}
          </ol>
          <div className="mt-2 flex justify-between text-xs text-muted">
            <span>Healthiest</span>
            <span>Most toxic</span>
          </div>
        </section>

        {/* Two doors */}
        <section className="mx-auto grid max-w-6xl gap-4 px-6 pb-24 sm:grid-cols-2">
          <div className="card p-8">
            <p className="eyebrow">On your own</p>
            <h3 className="mt-3 text-3xl">Take it now</h3>
            <p className="mt-3 text-ink-2">
              Answer for your company as an employer or an employee. See your result on screen for
              free; leave an email to download the report.
            </p>
            <Link href="/assess" className="btn-primary mt-6">
              Start the assessment
            </Link>
          </div>
          <div className="card bg-paper-2/60 p-8">
            <p className="eyebrow">With your team</p>
            <h3 className="mt-3 text-3xl">Hear from everyone</h3>
            <p className="mt-3 text-ink-2">
              Share one anonymous link with up to {assessment.maxTeamResponses} people. Results appear
              once everyone has answered or you close the survey, so no one can be singled out.
            </p>
            <Link href="/signup" className="btn-secondary mt-6">
              Set this up for your team
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}

import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { assessment } from "@/config/assessment";
import { store } from "@/lib/db";
import { scoreStored, UUID_RE } from "@/lib/results";
import { DraftBanner, Footer, Header } from "@/components/site-chrome";
import { ResultView } from "@/components/result-view";
import { DownloadButton } from "@/components/email-gate";
import { CopyButton } from "@/components/copy-button";

export const metadata: Metadata = { title: "Your result", robots: { index: false } };

export default function ResultPage({ params }: PageProps<"/result/[id]">) {
  return (
    <>
      <DraftBanner />
      <Header />
      <main className="mx-auto w-full max-w-5xl flex-1 px-6 pb-24 pt-4">
        <Suspense fallback={<div className="h-[28rem] animate-pulse rounded-3xl bg-night/90" />}>
          <SoloResult params={params} />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}

async function SoloResult({ params }: { params: PageProps<"/result/[id]">["params"] }) {
  const { id } = await params;
  if (!UUID_RE.test(id)) notFound();
  const response = await store.getResponse(id);
  if (!response || response.mode !== "solo") notFound();
  const result = scoreStored([response]);
  if (!result) {
    return <p className="text-ink-2">This result was made with an older version of the assessment and can&rsquo;t be shown.</p>;
  }
  const { brand } = assessment;

  return (
    <>
      <ResultView
        result={result}
        company={response.company}
        actions={
          <>
            <DownloadButton responseId={response.id} />
            <a href={brand.bookingUrl} target="_blank" rel="noopener" className="btn-secondary">
              Book a {brand.deepDiveName}
            </a>
          </>
        }
      />
      <section className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="card p-6">
          <p className="eyebrow">See the whole picture</p>
          <h2 className="mt-3 text-2xl">One view is a start. Your team&rsquo;s is the truth.</h2>
          <p className="mt-2 text-ink-2">
            Share an anonymous link with up to {assessment.maxTeamResponses} people and see the combined
            result. Free.
          </p>
          <Link href="/signup" className="btn-secondary mt-5">
            Set this up for your team
          </Link>
        </div>
        <div className="card p-6">
          <p className="eyebrow">Pass it on</p>
          <h2 className="mt-3 text-2xl">Think someone should see this?</h2>
          <p className="mt-2 text-ink-2">
            Send the assessment to a colleague, your HR lead or your boss. It takes about 4 minutes.
          </p>
          <CopyButton
            value="/"
            label="Share the assessment"
            className="btn-secondary mt-5"
            share={{ title: "Culture Health Index", text: "Where does our culture really stand? 12 questions, 4 minutes." }}
          />
        </div>
      </section>
    </>
  );
}

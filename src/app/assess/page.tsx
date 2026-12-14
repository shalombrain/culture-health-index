import type { Metadata } from "next";
import { assessment } from "@/config/assessment";
import { publicQuestions } from "@/lib/assessment/public";
import { DraftBanner, Header } from "@/components/site-chrome";
import { SoloAssessment } from "./solo-assessment";

export const metadata: Metadata = { title: "Take the assessment" };

export default function AssessPage() {
  return (
    <>
      <DraftBanner />
      <Header />
      <main className="flex-1">
        <SoloAssessment
          questions={{
            employee: publicQuestions("employee", "{company}"),
            employer: publicQuestions("employer", "{company}"),
          }}
          intro={assessment.roleIntro}
        />
      </main>
    </>
  );
}

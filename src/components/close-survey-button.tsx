"use client";

import { closeSurvey } from "@/app/actions/survey";

export function CloseSurveyButton({ surveyId, enough }: { surveyId: string; enough: boolean }) {
  return (
    <form
      action={closeSurvey}
      onSubmit={(e) => {
        const msg = enough
          ? "Close this survey? The link will stop accepting answers and the result will be locked as final."
          : "Close this survey? Fewer than 5 people have answered, so there won't be a result for this round.";
        if (!confirm(msg)) e.preventDefault();
      }}
    >
      <input type="hidden" name="surveyId" value={surveyId} />
      <button type="submit" className="btn-secondary">
        Close survey
      </button>
    </form>
  );
}

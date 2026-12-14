"use client";

import { useEffect, useRef, useState } from "react";
import { unlockSoloDownload } from "@/app/actions/download";

export function DownloadButton({ responseId, className }: { responseId: string; className?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={className ?? "btn-primary"}>
        Download the report
      </button>
      {open && <EmailGate responseId={responseId} onClose={() => setOpen(false)} />}
    </>
  );
}

function EmailGate({ responseId, onClose }: { responseId: string; onClose: () => void }) {
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const [error, setError] = useState<string | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    // No close() in cleanup: it fires onClose, and unmounting removes the dialog anyway.
    const d = dialogRef.current;
    if (d && !d.open) d.showModal();
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setState("busy");
    setError(null);
    const res = await unlockSoloDownload({ responseId, email, consent });
    if ("error" in res) {
      setError(res.error);
      setState("idle");
      return;
    }
    setState("done");
    // Trigger the file download (an API route, not a page).
    const a = document.createElement("a");
    a.href = `/api/report/solo/${responseId}`;
    a.download = "";
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={(e) => e.target === dialogRef.current && onClose()}
      className="m-auto w-[min(92vw,30rem)] rounded-3xl bg-paper p-0 text-ink backdrop:bg-ink/50"
    >
      <form onSubmit={submit} className="p-8">
        {state === "done" ? (
          <>
            <h2 className="text-3xl">Your report is on its way</h2>
            <p className="mt-3 text-ink-2">
              The download should start now. We&rsquo;ve also emailed a copy to {email}.
            </p>
            <button type="button" onClick={onClose} className="btn-primary mt-8 w-full">
              Done
            </button>
          </>
        ) : (
          <>
            <h2 className="text-3xl">Get your report</h2>
            <p className="mt-2 text-ink-2">
              A one-page PDF of your result. It downloads straight away and we&rsquo;ll email you a
              copy.
            </p>
            <label htmlFor="gate-email" className="label mt-6">
              Email
            </label>
            <input
              id="gate-email"
              type="email"
              required
              autoFocus
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="field"
              placeholder="you@company.com"
            />
            <label className="mt-4 flex cursor-pointer items-start gap-3 text-sm leading-relaxed text-ink-2">
              <input
                type="checkbox"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
                className="mt-1 h-4 w-4 accent-ink"
              />
              <span>
                Also send me the newsletter about building healthier cultures. Unsubscribe any time.
              </span>
            </label>
            {error && (
              <p role="alert" className="mt-4 text-sm text-critical">
                {error}
              </p>
            )}
            <button type="submit" disabled={state === "busy"} className="btn-primary mt-6 w-full">
              {state === "busy" ? "Preparing…" : "Download PDF"}
            </button>
            <p className="mt-4 text-xs text-muted">
              We use your email to send this report. See our{" "}
              <a href="/privacy" className="underline" target="_blank">
                privacy notice
              </a>
              .
            </p>
          </>
        )}
      </form>
    </dialog>
  );
}

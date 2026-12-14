import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { assessment } from "@/config/assessment";
import { currentAccount } from "@/lib/auth/session";
import { deleteMyAccount } from "@/app/actions/survey";

export const metadata: Metadata = { title: "Settings", robots: { index: false } };

export default function SettingsPage({ searchParams }: PageProps<"/dashboard/settings">) {
  return (
    <Suspense>
      <Settings searchParams={searchParams} />
    </Suspense>
  );
}

async function Settings({ searchParams }: { searchParams: PageProps<"/dashboard/settings">["searchParams"] }) {
  const account = await currentAccount();
  if (!account) redirect("/login");
  const error = (await searchParams).error;

  return (
    <div className="max-w-2xl">
      <h1 className="text-5xl">Settings</h1>
      <dl className="card mt-8 divide-y divide-line">
        {[
          ["Name", account.name],
          ["Company", account.company],
          ["Email", account.email],
          ["Newsletter", account.newsletterConsent ? "Subscribed" : "Not subscribed"],
        ].map(([k, v]) => (
          <div key={k} className="flex justify-between gap-4 px-6 py-4">
            <dt className="text-muted">{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 text-sm text-muted">
        To change these details, email{" "}
        <a className="underline" href={`mailto:${assessment.brand.contactEmail}`}>
          {assessment.brand.contactEmail}
        </a>
        .
      </p>

      <section className="mt-16 rounded-2xl border border-critical/30 p-6">
        <h2 className="text-2xl">Delete your account</h2>
        <p className="mt-2 text-ink-2">
          This permanently deletes your account, every survey round, all team responses and comments,
          and your email from our list. It can&rsquo;t be undone.
        </p>
        <form action={deleteMyAccount} className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="sm:w-56">
            <label htmlFor="confirm" className="label">
              Type DELETE to confirm
            </label>
            <input id="confirm" name="confirm" className="field" autoComplete="off" />
          </div>
          <button type="submit" className="btn bg-critical text-paper hover:bg-critical/90">
            Delete everything
          </button>
        </form>
        {error === "server" && (
          <p role="alert" className="mt-3 text-sm text-critical">
            Something went wrong on our side. Please try again in a moment.
          </p>
        )}
        {error === "confirm" && (
          <p role="alert" className="mt-3 text-sm text-critical">
            Type DELETE in capitals to confirm.
          </p>
        )}
      </section>
    </div>
  );
}

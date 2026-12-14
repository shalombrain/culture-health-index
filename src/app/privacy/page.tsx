import type { Metadata } from "next";
import { assessment } from "@/config/assessment";
import { Footer, Header } from "@/components/site-chrome";

export const metadata: Metadata = { title: "Privacy notice" };

// DRAFT: have this reviewed before launch. Written to cover the Nigeria Data
// Protection Act 2023 and UK GDPR at the level this product needs.
export default function PrivacyPage() {
  const { brand, minTeamResponses } = assessment;
  const contact = brand.contactEmail;
  return (
    <>
      <Header />
      <main className="mx-auto w-full max-w-2xl flex-1 px-6 pb-24 pt-8 leading-relaxed text-ink-2 [&_h2]:mt-10 [&_h2]:text-2xl [&_h2]:text-ink [&_li]:mt-2 [&_p]:mt-3 [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-5">
        <h1 className="text-5xl text-ink">Privacy notice</h1>
        <p className="text-sm text-muted">Last updated December 2026</p>

        <p>
          {brand.productName} is run by {brand.preparedBy} ({brand.credit.toLowerCase()}). This notice
          explains what we collect, why, and your rights under the Nigeria Data Protection Act 2023 and
          UK GDPR. Contact: <a className="underline" href={`mailto:${contact}`}>{contact}</a>.
        </p>

        <h2>Team respondents</h2>
        <p>If you answer through a team link, you are anonymous.</p>
        <ul>
          <li>We collect your answers and any optional comments, and nothing else: no name, email, role, team, IP address or device details are stored with them.</li>
          <li>The person who set up the survey sees totals only, and only once the survey has closed or everyone has answered, with at least {minTeamResponses} responses. They never see one person&rsquo;s set of answers.</li>
          <li>Comments are shown without names, grouped by question, in a mixed order. Please don&rsquo;t include details that identify you.</li>
          <li>Your browser keeps a small note that you&rsquo;ve answered, to avoid duplicates. It never leaves your device.</li>
        </ul>

        <h2>Solo assessments</h2>
        <ul>
          <li>We store your answers, optional comments, your role (employer or employee) and the company name if you give one, so we can show and regenerate your result.</li>
          <li>If you download your report, we store your email to send it to you. If you tick the box, we also add you to our newsletter about culture. You can unsubscribe from any email.</li>
        </ul>

        <h2>Team account holders</h2>
        <ul>
          <li>We store your name, company and email to run your account, plus the surveys you create.</li>
          <li>Sign-in uses a one-time email link and a secure cookie. We don&rsquo;t use advertising or tracking cookies.</li>
        </ul>

        <h2>Why we use it (lawful basis)</h2>
        <ul>
          <li>Running the assessment, reports and accounts: to provide the service you asked for.</li>
          <li>Newsletter: your consent, which you can withdraw at any time.</li>
          <li>Keeping the service secure and working: our legitimate interests.</li>
        </ul>

        <h2>Who we share it with</h2>
        <p>
          We don&rsquo;t sell your data. We use a small number of processors to host the site and
          database and to send email. Some may store data outside Nigeria or the UK; where they do,
          we rely on appropriate safeguards.
        </p>

        <h2>How long we keep it</h2>
        <p>
          Account and survey data stay until you delete your account. Solo results and download emails
          are kept while the service runs unless you ask us to delete them.
        </p>

        <h2>Your rights</h2>
        <p>
          You can ask to see, correct or delete your data, object to its use, or withdraw consent.
          Account holders can delete everything from Settings. For anything else, email{" "}
          <a className="underline" href={`mailto:${contact}`}>{contact}</a> and we&rsquo;ll respond
          within 30 days. You can also complain to the Nigeria Data Protection Commission or the UK
          Information Commissioner&rsquo;s Office.
        </p>
        <p>
          Because team responses hold no personal data, we can&rsquo;t identify or remove one
          person&rsquo;s anonymous answers.
        </p>
      </main>
      <Footer />
    </>
  );
}

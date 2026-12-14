# Culture Health Index

A free 12-question culture assessment. Solo visitors get an archetype result and an email-gated PDF; team leaders share an anonymous link (up to 50 people) and get a live dashboard and a team report.

Built from the PRD (v0.2 draft, Dec 2026). Stack: Next.js 16 (App Router, Cache Components), Tailwind 4, Supabase Postgres, Resend, react-pdf.

## Run it locally

```bash
npm install
npm run dev
```

With no environment variables set, the app runs fully on this machine:

- Data goes to `.data/db.json` (git-ignored). Delete that file to start fresh.
- Emails (sign-in links, PDF copies) are printed to the dev server console instead of being sent.
- Newsletter sign-ups are logged, and every capture is stored in the database.

```bash
npm test          # scoring engine tests
npm run typecheck
npm run lint
```

## Editing content

All questions, points, healthy flags, condition bands, archetypes, pillar copy and brand settings live in **`src/config/assessment.ts`**. Nothing in the code needs to change when Victor's final content arrives.

- Bump `version` whenever anything changes. Every response stores the version it was scored with.
- Set `draft: false` to remove the "Draft content" banner.
- `profileOverrides` sets the archetype for any of the 6 unmapped High/Low profiles. Any profile not listed goes to the nearest archetype, and ties go to the less healthy one.
- `pillarContent` takes `High`/`Low` blocks now; add `Great`/`Good`/`Fair`/`Weak`/`Critical` blocks later, and they take priority automatically.
- `brand` holds the sender, footer, credit, booking link and contact email, so moving to the FourthCanvas brand only means editing settings there.

## Going live

1. **Supabase:** create a project (London region) and run `supabase/migrations/0001_init.sql` in the SQL editor. Set `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`. The anon key is not used: row-level security is on with no policies, and all access goes through the server.
2. **Brevo (email + newsletter):** verify a sender address, create an API key, and create a contact list. Set `BREVO_API_KEY`, `EMAIL_FROM_NAME`, `EMAIL_FROM_ADDRESS`, `NEWSLETTER_PROVIDER=brevo` and `BREVO_LIST_ID`. With a domain of your own later, authenticate it in Brevo for better deliverability. (Resend also works: set `RESEND_API_KEY` instead.)
3. **Vercel:** import the repo and set the variables above plus `SITE_URL` (your `…vercel.app` address, or your domain later) and `SESSION_SECRET` (`openssl rand -base64 48`).
4. **Own domain (optional, any time):** add it in Vercel → Domains, update `SITE_URL`, and redeploy.
5. Replace the placeholder `bookingUrl`, and get the privacy notice (`src/app/privacy/page.tsx`) reviewed.

See `.env.example` for every variable.

## Where things are

| Area | Path |
| --- | --- |
| Scoring engine (pure, tested) | `src/lib/scoring/` |
| Data store (Supabase or local file) | `src/lib/db/` |
| Email-link sign-in, sessions | `src/app/actions/auth.ts`, `src/lib/auth/session.ts` |
| Anonymity rules (min 5, counts only, shuffled comments) | `src/lib/survey-view.ts` |
| Solo / team PDFs | `src/lib/pdf/` |
| Pages | `src/app/` (`/assess`, `/result/[id]`, `/s/[slug]`, `/dashboard`, …) |

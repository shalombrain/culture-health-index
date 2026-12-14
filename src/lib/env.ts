import "server-only";

export const env = {
  siteUrl: (process.env.SITE_URL ?? "http://localhost:3000").replace(/\/$/, ""),
  /** Read when signing, so builds don't need the secret. */
  get sessionSecret(): string {
    const s = process.env.SESSION_SECRET;
    if (s) return s;
    if (process.env.NODE_ENV === "production") throw new Error("SESSION_SECRET must be set in production");
    return "dev-only-session-secret-change-me";
  },
  resendApiKey: process.env.RESEND_API_KEY ?? "",
  brevoApiKey: process.env.BREVO_API_KEY ?? "",
  /** Sender overrides; fall back to brand settings in the config. */
  emailFromName: process.env.EMAIL_FROM_NAME ?? "",
  emailFromAddress: process.env.EMAIL_FROM_ADDRESS ?? "",
  /** Brevo contact list that newsletter sign-ups are added to. */
  brevoListId: Number(process.env.BREVO_LIST_ID ?? "") || null,
  /** Comma-separated emails allowed into internal admin views (phase 2). */
  adminEmails: (process.env.ADMIN_EMAILS ?? "").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean),
};

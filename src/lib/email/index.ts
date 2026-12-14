import "server-only";
import { Resend } from "resend";
import { env } from "@/lib/env";
import { assessment } from "@/config/assessment";

export interface Mail {
  to: string;
  subject: string;
  html: string;
  text: string;
  attachments?: { filename: string; content: Buffer }[];
}

export function sender() {
  return {
    name: env.emailFromName || assessment.brand.senderName,
    email: env.emailFromAddress || assessment.brand.senderEmail,
  };
}

/**
 * Sends through Brevo when BREVO_API_KEY is set, otherwise Resend when
 * RESEND_API_KEY is set, otherwise logs to the server console so links can be
 * clicked in local development.
 */
export async function sendMail(mail: Mail): Promise<void> {
  if (env.brevoApiKey) return sendBrevo(mail);
  if (env.resendApiKey) return sendResend(mail);
  console.log(
    `\n[chi:mail] to=${mail.to} subject="${mail.subject}"` +
      (mail.attachments?.length ? ` attachments=${mail.attachments.map((a) => a.filename).join(",")}` : "") +
      `\n${mail.text}\n`,
  );
}

async function sendBrevo(mail: Mail): Promise<void> {
  const res = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: { "api-key": env.brevoApiKey, "content-type": "application/json", accept: "application/json" },
    body: JSON.stringify({
      sender: sender(),
      to: [{ email: mail.to }],
      subject: mail.subject,
      htmlContent: mail.html,
      textContent: mail.text,
      attachment: mail.attachments?.map((a) => ({ name: a.filename, content: a.content.toString("base64") })),
    }),
  });
  if (!res.ok) throw new Error(`Brevo email failed: ${res.status} ${await res.text()}`);
}

async function sendResend(mail: Mail): Promise<void> {
  const from = sender();
  const { error } = await new Resend(env.resendApiKey).emails.send({
    from: `${from.name} <${from.email}>`,
    to: mail.to,
    subject: mail.subject,
    html: mail.html,
    text: mail.text,
    attachments: mail.attachments,
  });
  if (error) throw new Error(`Email failed: ${error.message}`);
}

export function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

/** Minimal branded wrapper. */
export function layout(bodyHtml: string) {
  const { footer, contactEmail } = assessment.brand;
  return `<!doctype html><html><body style="margin:0;background:#F4F0EA;font-family:Helvetica,Arial,sans-serif;color:#1F1D1A">
<div style="max-width:560px;margin:0 auto;padding:32px 24px">
${bodyHtml}
<p style="margin-top:40px;font-size:12px;color:#7A736A">${escapeHtml(footer)} · <a style="color:#7A736A" href="mailto:${contactEmail}">${contactEmail}</a></p>
</div></body></html>`;
}

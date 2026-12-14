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

/**
 * Sends through Resend when RESEND_API_KEY is set. Otherwise logs to the
 * server console so links can be clicked in local development.
 */
export async function sendMail(mail: Mail): Promise<void> {
  const { senderName, senderEmail } = assessment.brand;
  if (!env.resendApiKey) {
    console.log(
      `\n[chi:mail] to=${mail.to} subject="${mail.subject}"` +
        (mail.attachments?.length ? ` attachments=${mail.attachments.map((a) => a.filename).join(",")}` : "") +
        `\n${mail.text}\n`,
    );
    return;
  }
  const resend = new Resend(env.resendApiKey);
  const { error } = await resend.emails.send({
    from: `${senderName} <${senderEmail}>`,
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

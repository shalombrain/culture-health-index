"use server";

import { guarded, TRY_AGAIN } from "@/lib/guarded";
import { assessment } from "@/config/assessment";
import { store } from "@/lib/db";
import { cleanEmail } from "@/lib/assessment/validate";
import { escapeHtml, layout, sendMail } from "@/lib/email";
import { subscribeQuietly } from "@/lib/newsletter";
import { renderSoloPdf } from "@/lib/pdf/render";
import { scoreStored, UUID_RE } from "@/lib/results";
import { env } from "@/lib/env";

/**
 * The email gate. Records the email against the result, subscribes it to the
 * newsletter if the person agreed, emails the PDF, and unlocks the download.
 */
export async function unlockSoloDownload(input: {
  responseId: unknown;
  email: unknown;
  consent: unknown;
}): Promise<{ ok: true } | { error: string }> {
  return guarded("download unlock", () => unlockSoloDownloadImpl(input), () => ({ error: TRY_AGAIN }));
}

async function unlockSoloDownloadImpl(input: {
  responseId: unknown;
  email: unknown;
  consent: unknown;
}): Promise<{ ok: true } | { error: string }> {
  const email = cleanEmail(input.email);
  if (!email) return { error: "Please enter a valid email address." };
  if (typeof input.responseId !== "string" || !UUID_RE.test(input.responseId)) {
    return { error: "We couldn't find that result." };
  }
  const response = await store.getResponse(input.responseId);
  if (!response) return { error: "We couldn't find that result." };
  const result = scoreStored([response]);
  if (!result) return { error: "This result can no longer be generated." };

  const consent = input.consent === true;
  await store.addEmailCapture({
    email,
    source: "download",
    consent,
    responseId: response.id,
    surveyId: response.surveyId,
  });
  if (consent) await subscribeQuietly(email, ["chi-download", `archetype:${result.archetype.id}`]);

  // Email a copy. A mail failure must not block the instant download.
  try {
    const pdf = await renderSoloPdf(result, response.company);
    const { brand } = assessment;
    const resultUrl = `${env.siteUrl}/result/${response.id}`;
    await sendMail({
      to: email,
      subject: `Your culture archetype: ${result.archetype.name}`,
      text: `Your ${brand.productName} result is attached.\n\nYou can view it again at ${resultUrl}\n\nWant help acting on it? Book a ${brand.deepDiveName}: ${brand.bookingUrl}\n\n${brand.senderName}`,
      html: layout(`
        <p style="font-size:13px;color:#7A736A;margin:0">${escapeHtml(brand.productName)}</p>
        <h1 style="font-family:Georgia,serif;font-weight:400;font-size:30px;margin:8px 0 12px">${escapeHtml(result.archetype.name)}</h1>
        <p style="font-size:15px;line-height:1.6">${escapeHtml(result.archetype.summary)}</p>
        <p style="font-size:15px;line-height:1.6">Your one-page report is attached. You can also <a href="${resultUrl}">view your result online</a>.</p>
        <p style="font-size:15px;line-height:1.6">Want help acting on it? <a href="${brand.bookingUrl}">Book a ${escapeHtml(brand.deepDiveName)}</a>.</p>
        <p style="font-size:15px">${escapeHtml(brand.senderName)}</p>`),
      attachments: [{ filename: "culture-health-index.pdf", content: pdf }],
    });
  } catch (e) {
    console.error("[chi] report email failed", e);
  }
  return { ok: true };
}

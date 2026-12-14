import "server-only";
import { env } from "@/lib/env";

/**
 * Newsletter sync. Every capture is stored in our own database first
 * (email_captures), so nothing is lost before a tool is chosen.
 * Set NEWSLETTER_PROVIDER=brevo (with BREVO_API_KEY and BREVO_LIST_ID) to add
 * consenting addresses to a Brevo contact list. Add other tools as cases below.
 */
export interface NewsletterAdapter {
  subscribe(email: string, tags: string[]): Promise<void>;
}

const noop: NewsletterAdapter = {
  async subscribe(email, tags) {
    if (process.env.NODE_ENV !== "production") {
      console.log(`[chi:newsletter] would subscribe ${email} tags=${tags.join(",")}`);
    }
  },
};

/** Adds the contact to a Brevo list; updates it if it already exists. */
const brevo: NewsletterAdapter = {
  async subscribe(email) {
    if (!env.brevoApiKey || !env.brevoListId) {
      throw new Error("Brevo newsletter needs BREVO_API_KEY and BREVO_LIST_ID");
    }
    const res = await fetch("https://api.brevo.com/v3/contacts", {
      method: "POST",
      headers: { "api-key": env.brevoApiKey, "content-type": "application/json", accept: "application/json" },
      body: JSON.stringify({
        email,
        listIds: [env.brevoListId],
        updateEnabled: true,
      }),
    });
    // 201 created, 204 updated.
    if (!res.ok) throw new Error(`Brevo contact failed: ${res.status} ${await res.text()}`);
  },
};

export function newsletter(): NewsletterAdapter {
  switch (process.env.NEWSLETTER_PROVIDER) {
    case "brevo":
      return brevo;
    default:
      return noop;
  }
}

/** Never let a newsletter outage break a download or sign-up. */
export async function subscribeQuietly(email: string, tags: string[]) {
  try {
    await newsletter().subscribe(email, tags);
  } catch (e) {
    console.error("[chi:newsletter] subscribe failed", e);
  }
}

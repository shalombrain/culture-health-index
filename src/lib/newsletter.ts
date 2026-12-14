import "server-only";

/**
 * Newsletter sync. Every capture is stored in our own database first
 * (email_captures), so nothing is lost before a tool is chosen.
 * When the newsletter tool is named, implement `subscribe` for its API
 * and set NEWSLETTER_PROVIDER.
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

export function newsletter(): NewsletterAdapter {
  switch (process.env.NEWSLETTER_PROVIDER) {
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

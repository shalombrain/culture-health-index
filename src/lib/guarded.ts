import "server-only";
import { unstable_rethrow } from "next/navigation";

export const TRY_AGAIN = "Something went wrong on our side. Please try again in a moment.";

/**
 * Runs a server action body. Unexpected failures (database, email provider)
 * are logged with a label for the host's logs and turned into a friendly
 * result instead of crashing the page. Next.js redirects/notFound pass through.
 */
export async function guarded<T>(label: string, fn: () => Promise<T>, onError: () => T): Promise<T> {
  try {
    return await fn();
  } catch (e) {
    unstable_rethrow(e);
    console.error(`[chi] ${label} failed:`, e);
    return onError();
  }
}

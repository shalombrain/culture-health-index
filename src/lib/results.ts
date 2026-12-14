import "server-only";
import { assessment } from "@/config/assessment";
import type { StoredResponse } from "@/lib/db";
import { score, type Result } from "@/lib/scoring";

/** Score stored responses; null if they no longer fit the current config. */
export function scoreStored(responses: StoredResponse[]): Result | null {
  try {
    return score(
      assessment,
      responses.map((r) => r.answers),
    );
  } catch (e) {
    console.error("[chi] could not score responses", e);
    return null;
  }
}

export const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

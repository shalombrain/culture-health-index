import "server-only";
import { fileStore } from "./file-store";
import { supabaseStore } from "./supabase-store";
import type { Store } from "./types";

export const usingSupabase = Boolean(
  process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY,
);

const isProductionRuntime =
  process.env.NODE_ENV === "production" && process.env.NEXT_PHASE !== "phase-production-build";

/**
 * In production the local file store can't work (hosts like Vercel have a
 * read-only filesystem), so fail loudly with the fix instead of falling back.
 * Set ALLOW_FILE_STORE=1 to run a production build locally without Supabase.
 */
const misconfigured: Store = new Proxy({} as Store, {
  get() {
    return async () => {
      throw new Error(
        "[chi] Database not configured: set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY " +
          "for this environment, then redeploy.",
      );
    };
  },
});

export const store: Store = usingSupabase
  ? supabaseStore
  : isProductionRuntime && !process.env.ALLOW_FILE_STORE
    ? misconfigured
    : fileStore;

export type * from "./types";

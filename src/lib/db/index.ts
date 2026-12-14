import "server-only";
import { fileStore } from "./file-store";
import { supabaseStore } from "./supabase-store";
import type { Store } from "./types";

export const usingSupabase = Boolean(
  process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY,
);

if (!usingSupabase && process.env.NODE_ENV === "production" && process.env.NEXT_PHASE !== "phase-production-build") {
  console.warn("[chi] Supabase is not configured; falling back to the local file store.");
}

export const store: Store = usingSupabase ? supabaseStore : fileStore;
export type * from "./types";

import "server-only";
import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { io } from "next/cache";
import { env } from "@/lib/env";
import { store, type Account } from "@/lib/db";

const COOKIE = "chi_session";
const MAX_AGE_S = 60 * 60 * 24 * 30; // 30 days
export const LINK_TTL_MS = 1000 * 60 * 30; // 30 minutes

function sign(value: string) {
  return createHmac("sha256", env.sessionSecret).update(value).digest("base64url");
}

export function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export function newToken() {
  return randomBytes(32).toString("base64url");
}

export async function startSession(accountId: string) {
  const exp = Math.floor(Date.now() / 1000) + MAX_AGE_S;
  const value = `${accountId}.${exp}`;
  (await cookies()).set(COOKIE, `${value}.${sign(value)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE_S,
  });
}

export async function endSession() {
  (await cookies()).delete(COOKIE);
}

async function sessionAccountId(): Promise<string | null> {
  const raw = (await cookies()).get(COOKIE)?.value;
  if (!raw) return null;
  const i = raw.lastIndexOf(".");
  const value = raw.slice(0, i);
  const sig = raw.slice(i + 1);
  const expected = sign(value);
  if (sig.length !== expected.length || !timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) {
    return null;
  }
  const [id, exp] = value.split(".");
  await io(); // request-time clock read under Cache Components
  if (!id || Number(exp) * 1000 < Date.now()) return null;
  return id;
}

/** The signed-in account, or null. */
export async function currentAccount(): Promise<Account | null> {
  const id = await sessionAccountId();
  return id ? store.getAccount(id) : null;
}

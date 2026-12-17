import "server-only";
import { cookies } from "next/headers";
import { ACCESS_COOKIE, hasAccess, isDemoMode, isSandbox } from "./access";

export const DEMO_MESSAGE = "This is a read-only demo. Changes aren't saved.";

/**
 * Second check behind proxy.ts, run at the start of every action that writes.
 * Returns the message to show, or null when the write may go ahead.
 */
export async function writeBlocked(): Promise<string | null> {
  if (isDemoMode()) return DEMO_MESSAGE;
  // The sandbox saves in the browser; nothing it does may reach Airtable.
  if (isSandbox()) return "This demo saves changes on your device only.";
  if (!(await hasAccess((await cookies()).get(ACCESS_COOKIE)?.value))) return "Sign in again to save changes.";
  return null;
}

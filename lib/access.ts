/**
 * Who can use the app. Read by proxy.ts and by server code, never sent to the browser.
 *
 * - APP_PASSWORD set: everyone signs in once, and a cookie remembers them for 30 days.
 * - DEMO_MODE=true: nothing can be saved, edited or deleted (portfolio demo).
 * - DEMO_MODE=sandbox: public demo on fictional data saved in each visitor's browser. No password,
 *   no Airtable, no token needed.
 * - Neither set: open in development, closed in production, so a deploy that forgot
 *   APP_PASSWORD never ends up writable by anyone with the link.
 */

export const ACCESS_COOKIE = "fsc_access";
export const ACCESS_MAX_AGE = 60 * 60 * 24 * 30; // 30 days, in seconds

/** Where data comes from: the team's Airtable base, the same base read-only, or the browser sandbox. */
export type DataMode = "airtable" | "readonly" | "sandbox";

export function dataMode(): DataMode {
  const value = process.env.DEMO_MODE?.trim().toLowerCase();
  if (value === "sandbox") return "sandbox";
  if (value === "true") return "readonly";
  return "airtable";
}

/** Read-only demo on the real base. */
export function isDemoMode(): boolean {
  return dataMode() === "readonly";
}

export function isSandbox(): boolean {
  return dataMode() === "sandbox";
}

/** True when the password screen guards the app. */
export function gateIsOn(): boolean {
  if (isSandbox()) return false;
  if (process.env.APP_PASSWORD) return true;
  return process.env.NODE_ENV === "production" && !isDemoMode();
}

/** The cookie value for a password: a hash, so the password itself never sits in the browser. */
export async function accessToken(password: string): Promise<string> {
  const data = new TextEncoder().encode(`field-sales-crm:access:v1:${password}`);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/** Compares two equal-length hex strings without stopping at the first difference. */
function sameText(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

/** Whether a request with this cookie value may use the app. */
export async function hasAccess(cookieValue: string | undefined): Promise<boolean> {
  if (!gateIsOn()) return true;
  const password = process.env.APP_PASSWORD;
  if (!password || !cookieValue) return false;
  return sameText(cookieValue, await accessToken(password));
}

export async function passwordMatches(attempt: string): Promise<boolean> {
  const password = process.env.APP_PASSWORD;
  if (!password) return false;
  return sameText(await accessToken(attempt), await accessToken(password));
}

/** Only same-site paths, so the sign-in screen can't be used to send people elsewhere. */
export function safeNext(value: unknown): string {
  if (typeof value !== "string" || !value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) {
    return "/";
  }
  return value.startsWith("/unlock") ? "/" : value;
}

"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ACCESS_COOKIE, ACCESS_MAX_AGE, accessToken, passwordMatches, safeNext } from "@/lib/access";

export type UnlockState = { error: string } | null;

export async function unlock(_previous: UnlockState, form: FormData): Promise<UnlockState> {
  const password = process.env.APP_PASSWORD;
  if (!password) return { error: "Sign-in isn't set up yet. Add APP_PASSWORD to the environment." };

  const attempt = String(form.get("password") ?? "");
  if (!(await passwordMatches(attempt))) {
    // A short pause makes guessing slow.
    await new Promise((resolve) => setTimeout(resolve, 700));
    return { error: "That password isn't right." };
  }

  (await cookies()).set(ACCESS_COOKIE, await accessToken(password), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: ACCESS_MAX_AGE,
  });
  redirect(safeNext(form.get("next")));
}

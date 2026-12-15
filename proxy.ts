import { NextResponse, type NextRequest } from "next/server";
import { ACCESS_COOKIE, hasAccess } from "@/lib/access";

/** Password gate: without the access cookie, pages go to /unlock and other requests get 401. */
export async function proxy(request: NextRequest) {
  if (await hasAccess(request.cookies.get(ACCESS_COOKIE)?.value)) return NextResponse.next();

  const isPage = request.method === "GET" && request.headers.get("accept")?.includes("text/html");
  if (!isPage) return new NextResponse("Sign in first.", { status: 401 });

  const url = request.nextUrl.clone();
  url.pathname = "/unlock";
  url.search = "";
  const next = request.nextUrl.pathname + request.nextUrl.search;
  if (next !== "/") url.searchParams.set("next", next);
  return NextResponse.redirect(url);
}

export const config = {
  // Everything except the sign-in screen, static files, and the manifest and icons, which phones
  // fetch on their own without the sign-in cookie when the app is added to the home screen.
  matcher: ["/((?!unlock|_next/static|_next/image|manifest.webmanifest|icon/|apple-icon).*)"],
};

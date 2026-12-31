import { NextResponse, type NextRequest } from "next/server";
import {
  ACCESS,
  REFRESH,
  contentSecurityPolicy,
  coreUrl,
  hsts,
  sessionCookies,
  visitorHeaders,
  type Tokens,
} from "@/lib/config";

/** Runs before every page: renews the session, because pages can't set cookies, and sets the CSP. */
export async function proxy(request: NextRequest) {
  const refresh = request.cookies.get(REFRESH)?.value;
  let renewed: ReturnType<typeof sessionCookies> = [];
  let ended = false;

  if (refresh && !request.cookies.has(ACCESS)) {
    try {
      const response = await fetch(`${coreUrl}/v1/auth/refresh`, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...visitorHeaders(request.headers) },
        body: JSON.stringify({ refresh_token: refresh }),
        signal: AbortSignal.timeout(8000),
      });
      if (response.ok) renewed = sessionCookies((await response.json()) as Tokens);
      else ended = response.status === 401;
    } catch {
      // The API is away. The cookie stays, and the next page tries again.
    }
  }
  for (const { name, value } of renewed) request.cookies.set(name, value);
  if (ended) request.cookies.delete(REFRESH);

  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const policy = contentSecurityPolicy(nonce, process.env.NODE_ENV === "development");
  const headers = new Headers(request.headers);
  headers.set("Content-Security-Policy", policy);

  const response = NextResponse.next({ request: { headers } });
  response.headers.set("Content-Security-Policy", policy);
  if (hsts) response.headers.set("Strict-Transport-Security", hsts);
  for (const cookie of renewed) response.cookies.set(cookie);
  if (ended) response.cookies.delete(REFRESH);
  return response;
}

export const config = {
  matcher: "/((?!_next/static|_next/image|posters/|api/health|favicon.ico|logo).*)",
};

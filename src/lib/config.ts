/** Settings of the server. Nothing here may be imported by a client component. */

export const portalUrl = process.env.PORTAL_URL ?? "http://localhost:3000";
export const coreUrl = process.env.CORE_API_URL ?? "http://localhost:8000";
export const agentUrl = process.env.AGENT_API_URL ?? "http://localhost:9000";

const secure = portalUrl.startsWith("https://");

// Browsers accept the __Host- prefix only on secure cookies, which plain http can't set.
const prefix = secure ? "__Host-" : "";
export const ACCESS = `${prefix}cw_access`;
export const REFRESH = `${prefix}cw_refresh`;
export const THEME = "cw_theme";

const SEVEN_DAYS = 7 * 24 * 60 * 60;

export interface Tokens {
  access_token: string;
  refresh_token: string;
  expires_in: number;
}

/** The cookies of a session. The access cookie goes a minute early, so a token never ends mid-use. */
export function sessionCookies(tokens: Tokens) {
  const options = { httpOnly: true, secure, sameSite: "lax", path: "/" } as const;
  return [
    { name: ACCESS, value: tokens.access_token, ...options, maxAge: tokens.expires_in - 60 },
    { name: REFRESH, value: tokens.refresh_token, ...options, maxAge: SEVEN_DAYS },
  ];
}

/** Tells the core API who the visitor is, so its limits count them and not this portal. */
export function visitorHeaders(headers: Headers): Record<string, string> {
  const secret = process.env.PROXY_SECRET;
  // The last address was added by the host in front of this server. Earlier ones can be made up.
  const ip = headers.get("x-forwarded-for")?.split(",").at(-1)?.trim();
  return secret && ip ? { "X-CineWave-Client-IP": ip, "X-CineWave-Proxy-Secret": secret } : {};
}

export function contentSecurityPolicy(nonce: string, development: boolean) {
  return [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${development ? " 'unsafe-eval'" : ""}`,
    `style-src 'self' ${development ? "'unsafe-inline'" : `'nonce-${nonce}'`}`,
    "style-src-attr 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'self' https://sandbox.payhere.lk",
    "frame-ancestors 'none'",
    ...(secure ? ["upgrade-insecure-requests"] : []),
  ].join("; ");
}

export const hsts = secure ? "max-age=31536000; includeSubDomains" : null;

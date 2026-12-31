/** Where to go after signing in. Anything but a path on this site becomes the home page. */
export function safePath(value: unknown) {
  if (typeof value !== "string" || !value.startsWith("/")) return "/";
  try {
    const url = new URL(value, "http://portal.invalid");
    return url.host === "portal.invalid" ? url.pathname + url.search : "/";
  } catch {
    return "/";
  }
}

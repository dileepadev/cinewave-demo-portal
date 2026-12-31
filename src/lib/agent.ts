import "server-only";
import { accessToken } from "./api";
import { agentUrl } from "./config";

const problem = (status: number, code: string, detail: string) =>
  Response.json({ code, detail }, { status });

/** Passes a request from this portal's own pages to the agent API, with the visitor's token. */
export async function forward(request: Request, path: string) {
  // Browsers set this header themselves, and other sites can't change it.
  if (request.headers.get("sec-fetch-site") !== "same-origin") {
    return problem(403, "wrong_origin", "This request must come from CineWave.");
  }
  const token = await accessToken();
  if (!token) return problem(401, "not_signed_in", "Sign in to chat with CineAgent.");
  let response: Response;
  try {
    response = await fetch(`${agentUrl}${path}`, {
      method: request.method,
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: request.method === "POST" ? await request.text() : undefined,
      cache: "no-store",
    });
  } catch {
    return problem(503, "unreachable", "CineAgent can't be reached right now. Try again soon.");
  }
  const headers = new Headers({ "Cache-Control": "no-store", "X-Accel-Buffering": "no" });
  for (const name of ["content-type", "retry-after", "x-conversation-id"]) {
    const value = response.headers.get(name);
    if (value) headers.set(name, value);
  }
  return new Response(response.body, { status: response.status, headers });
}

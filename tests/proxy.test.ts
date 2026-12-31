import { NextRequest } from "next/server";
import { expect, it, vi } from "vitest";
import { proxy } from "@/proxy";

const request = (cookie: string) =>
  new NextRequest("http://localhost:3000/tickets", { headers: { cookie } });
const tokens = { access_token: "new-access", refresh_token: "new-refresh", expires_in: 900 };

it("renews a session before the page is made", async () => {
  const fetch = vi.fn(async () => Response.json(tokens));
  vi.stubGlobal("fetch", fetch);
  const response = await proxy(request("cw_refresh=old"));
  expect(fetch).toHaveBeenCalledOnce();
  expect(response.cookies.get("cw_access")?.value).toBe("new-access");
  // The page itself sees the new token too
  expect(response.headers.get("x-middleware-request-cookie")).toContain("cw_access=new-access");
});

it("leaves a working session alone", async () => {
  const fetch = vi.fn();
  vi.stubGlobal("fetch", fetch);
  await proxy(request("cw_access=a; cw_refresh=r"));
  await proxy(request(""));
  expect(fetch).not.toHaveBeenCalled();
});

it("forgets a session that has ended", async () => {
  vi.stubGlobal("fetch", async () => new Response("{}", { status: 401 }));
  const response = await proxy(request("cw_refresh=old"));
  expect(response.cookies.get("cw_refresh")?.value).toBe("");
});

it("keeps the session while the API is away", async () => {
  vi.stubGlobal("fetch", async () => {
    throw new TypeError("down");
  });
  const response = await proxy(request("cw_refresh=old"));
  expect(response.cookies.get("cw_refresh")).toBeUndefined();
});

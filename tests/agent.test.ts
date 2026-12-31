import { beforeEach, expect, it, vi } from "vitest";
import { forward } from "@/lib/agent";

const token = vi.hoisted(() => ({ value: "token" as string | undefined }));
vi.mock("@/lib/api", () => ({ accessToken: async () => token.value }));

const request = (site?: string) =>
  new Request("http://localhost:3000/api/chat", {
    method: "POST",
    body: '{"message":"hi"}',
    headers: site ? { "sec-fetch-site": site } : {},
  });

beforeEach(() => {
  token.value = "token";
});

it.each(["cross-site", "same-site", "none", undefined])("refuses a call from %s", async (site) => {
  const fetch = vi.fn();
  vi.stubGlobal("fetch", fetch);
  expect((await forward(request(site), "/v1/chat")).status).toBe(403);
  expect(fetch).not.toHaveBeenCalled();
});

it("needs someone signed in", async () => {
  token.value = undefined;
  expect((await forward(request("same-origin"), "/v1/chat")).status).toBe(401);
});

it("adds the token, and passes on only what the page needs", async () => {
  const fetch = vi.fn(
    async (_url: string, _init: RequestInit) =>
      new Response("data: x\n\n", {
        headers: { "x-conversation-id": "c1", "x-internal": "secret", "set-cookie": "a=b" },
      }),
  );
  vi.stubGlobal("fetch", fetch);
  const response = await forward(request("same-origin"), "/v1/chat");
  expect(fetch.mock.calls[0]?.[1]?.headers).toMatchObject({ Authorization: "Bearer token" });
  expect(response.headers.get("x-conversation-id")).toBe("c1");
  expect(response.headers.has("x-internal")).toBe(false);
  expect(response.headers.has("set-cookie")).toBe(false);
});

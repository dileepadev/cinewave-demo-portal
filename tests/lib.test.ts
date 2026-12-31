import { describe, expect, it } from "vitest";
import { contentSecurityPolicy, sessionCookies, visitorHeaders } from "@/lib/config";
import {
  dateTime,
  dayKey,
  duration,
  fromLocalInput,
  everyDay,
  groupByDay,
  posterSrc,
  rupees,
  toLocalInput,
} from "@/lib/format";
import { safePath } from "@/lib/navigation";

describe("times", () => {
  it("are the cinema's, not the visitor's", () => {
    expect(dateTime("2026-12-31T11:30:00Z")).toBe("Thu 31 Dec, 17:00");
    // Late evening in UTC is already the next day in Colombo.
    expect(dayKey("2026-12-31T19:00:00Z")).toBe("2027-01-01");
  });

  it("survive a form", () => {
    const local = toLocalInput("2026-12-31T19:00:00Z");
    expect(local).toBe("2027-01-01T00:30");
    expect(new Date(fromLocalInput(local)).toISOString()).toBe("2026-12-31T19:00:00.000Z");
  });

  it("group by the day at the cinema", () => {
    const groups = groupByDay([
      { starts_at: "2026-12-31T05:00:00Z" },
      { starts_at: "2026-12-31T19:00:00Z" },
    ]);
    expect(groups.map(([key]) => key)).toEqual(["2026-12-31", "2027-01-01"]);
  });
});

it("shows days without sales", () => {
  const now = Date.parse("2026-12-31T19:00:00Z"); // 1 January in Colombo
  const rows = everyDay([{ key: "2026-12-31", n: 5 }], 3, (key) => ({ key, n: 0 }), now);
  expect(rows).toEqual([
    { key: "2026-12-30", n: 0 },
    { key: "2026-12-31", n: 5 },
    { key: "2027-01-01", n: 0 },
  ]);
});

it("formats amounts, lengths and posters", () => {
  expect(rupees({ amount: 150000, currency: "LKR" })).toBe("LKR 1,500");
  expect(rupees({ amount: 150050, currency: "LKR" })).toBe("LKR 1,500.5");
  expect(duration(125)).toBe("2h 05m");
  expect(posterSrc("/v1/posters/abc")).toBe("/posters/abc");
});

describe("the page after signing in", () => {
  it.each([
    ["/tickets?a=1", "/tickets?a=1"],
    ["//evil.example", "/"],
    ["/\\evil.example", "/"],
    ["https://evil.example", "/"],
    ["javascript:alert(1)", "/"],
    ["/\t/evil.example", "/"],
    [["/a", "/b"], "/"],
    [undefined, "/"],
  ])("%s becomes %s", (value, path) => expect(safePath(value)).toBe(path));
});

describe("the session's cookies", () => {
  it("are out of reach for scripts and other sites", () => {
    for (const cookie of sessionCookies({
      access_token: "a",
      refresh_token: "r",
      expires_in: 900,
    })) {
      expect(cookie).toMatchObject({ httpOnly: true, sameSite: "lax", path: "/" });
    }
  });
});

describe("the visitor's address", () => {
  it("is the one the host added, not one the visitor made up", () => {
    process.env.PROXY_SECRET = "secret";
    const headers = new Headers({ "x-forwarded-for": "1.1.1.1, 9.9.9.9" });
    expect(visitorHeaders(headers)["X-CineWave-Client-IP"]).toBe("9.9.9.9");
    delete process.env.PROXY_SECRET;
    expect(visitorHeaders(headers)).toEqual({});
  });
});

it("allows only scripts with the page's nonce", () => {
  const policy = contentSecurityPolicy("abc", false);
  expect(policy).toContain("script-src 'self' 'nonce-abc' 'strict-dynamic';");
  expect(policy).toContain("frame-ancestors 'none'");
  expect(policy).not.toContain("unsafe-eval");
});

// @vitest-environment jsdom
import { act, cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Chat, explain, requestBody } from "@/components/Chat";
import { Countdown } from "@/components/Countdown";
import { SeatPicker } from "@/components/SeatPicker";
import type { SeatMap } from "@/lib/types";

const router = vi.hoisted(() => ({ refresh: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => router }));
vi.mock("@/actions/bookings", () => ({ holdSeats: vi.fn(async () => ({})) }));

beforeEach(() => {
  Element.prototype.scrollTo = vi.fn() as never;
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

const map: SeatMap = {
  showtime: {
    id: "s1",
    movie_id: "m1",
    movie_title: "Orbit Nine",
    hall_id: "h1",
    hall_name: "Hall 1",
    starts_at: "2030-01-01T12:00:00Z",
    ends_at: "2030-01-01T14:00:00Z",
    price: { amount: 150000, currency: "LKR" },
    seats_total: 8,
    seats_available: 7,
  },
  rows: [
    {
      label: "A",
      seats: Array.from({ length: 8 }, (_, i) => ({
        id: `A${i + 1}`,
        number: i + 1,
        accessible: i === 0,
        state: i === 7 ? "booked" : "available",
      })),
    },
  ],
};

describe("SeatPicker", () => {
  it("adds up, and stops at six seats", async () => {
    render(<SeatPicker map={map} initial={[]} />);
    for (let i = 1; i <= 6; i++) {
      await userEvent.click(screen.getByLabelText(new RegExp(`^Seat A${i}\\b`)));
    }
    expect(screen.getByText("6 seats: A1, A2, A3, A4, A5, A6")).toBeTruthy();
    expect(screen.getByText(/LKR 9,000/)).toBeTruthy();
    expect(screen.getByLabelText("Seat A7")).toHaveProperty("disabled", true);
  });

  it("drops seats that are taken by now", () => {
    render(<SeatPicker map={map} initial={["A2", "A8", "Z9"]} />);
    expect(screen.getByText("1 seat: A2")).toBeTruthy();
    expect(screen.getByLabelText("Seat A8, taken")).toHaveProperty("disabled", true);
  });
});

it("Countdown reads the page again at zero, once", () => {
  vi.useFakeTimers({ now: 0 });
  render(<Countdown until={new Date(61_000).toISOString()} />);
  expect(screen.getByRole("timer").textContent).toBe("1:01");
  act(() => vi.advanceTimersByTime(70_000));
  expect(screen.getByRole("timer").textContent).toBe("0:00");
  expect(router.refresh).toHaveBeenCalledOnce();
});

describe("Chat", () => {
  const stream = (...chunks: object[]) =>
    new Response(
      [...chunks.map((c) => `data: ${JSON.stringify(c)}\n\n`), "data: [DONE]\n\n"].join(""),
      { headers: { "content-type": "text/event-stream", "x-conversation-id": "c1" } },
    );
  const text = (delta: string) => [
    { type: "start" },
    { type: "text-start", id: "t" },
    { type: "text-delta", id: "t", delta },
    { type: "text-end", id: "t" },
    { type: "finish" },
  ];
  const card = { tool_call_id: "x1", title: "Hold 1 seat", lines: ["Orbit Nine", "Seat A2"] };

  it("sends one message, and never the history", () => {
    const messages = ["one", "two"].map((t, i) => ({
      id: String(i),
      role: "user" as const,
      parts: [{ type: "text" as const, text: t }],
    }));
    expect(requestBody(messages, { conversation_id: "c1" })).toEqual({
      conversation_id: "c1",
      message: "two",
    });
    expect(requestBody(messages, { conversation_id: "c1", approvals: { x: true } })).toEqual({
      conversation_id: "c1",
      approvals: { x: true },
    });
  });

  it("asks before something is done", async () => {
    const bodies: unknown[] = [];
    const answers = [
      stream(
        { type: "start" },
        { type: "data-approval", id: "x1", data: card },
        { type: "finish" },
      ),
      stream(...text("It is held.")),
    ];
    vi.stubGlobal("fetch", async (_: string, init: RequestInit) => {
      bodies.push(JSON.parse(String(init.body)));
      return answers.shift();
    });
    render(<Chat name="Alice" />);
    await userEvent.type(screen.getByLabelText("Message to CineAgent"), "Hold A2{Enter}");
    await userEvent.click(await screen.findByRole("button", { name: "Confirm" }));
    expect(await screen.findByText("It is held.")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Confirm" })).toBeNull();
    expect(bodies).toEqual([
      { message: "Hold A2" },
      { conversation_id: "c1", approvals: { x1: true } },
    ]);
  });

  it("shows no pictures and no HTML from an answer", async () => {
    vi.stubGlobal("fetch", async () =>
      stream(...text("![x](https://evil.example/?q=secret) <b id='raw'>hi</b> done")),
    );
    const { container } = render(<Chat name="Alice" />);
    await userEvent.click(screen.getByRole("button", { name: "My bookings" }));
    await screen.findByText(/done/);
    expect(container.querySelector("img, #raw")).toBeNull();
  });

  it("explains a refusal in the API's words", async () => {
    expect(explain('{"detail":"Take a break."}')).toBe("Take a break.");
    expect(explain("<html>")).toMatch(/couldn’t answer/);
    vi.stubGlobal("fetch", async () => Response.json({ detail: "Take a break." }, { status: 429 }));
    render(<Chat name="Alice" />);
    await userEvent.click(screen.getByRole("button", { name: "My bookings" }));
    expect((await screen.findByRole("alert")).textContent).toBe("Take a break.");
  });
});

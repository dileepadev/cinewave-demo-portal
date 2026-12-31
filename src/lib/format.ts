import type { Money } from "./types";

/** Every time in the portal is the time at the cinema, wherever the visitor is. */
const ZONE = "Asia/Colombo";
const OFFSET = "+05:30";

const format = (options: Intl.DateTimeFormatOptions) => {
  const formatter = new Intl.DateTimeFormat("en-GB", { timeZone: ZONE, ...options });
  return (value: string | Date) => formatter.format(new Date(value));
};

export const time = format({ hour: "2-digit", minute: "2-digit" });
export const day = format({ weekday: "short", day: "numeric", month: "short" });
export const longDate = format({ day: "numeric", month: "long", year: "numeric" });
export const dateTime = (value: string | Date) => `${day(value)}, ${time(value)}`;

/** The day at the cinema as YYYY-MM-DD. */
export const dayKey = (value: string | Date) =>
  new Intl.DateTimeFormat("sv-SE", { timeZone: ZONE }).format(new Date(value));

/** For and from an `<input type="datetime-local">`. */
export const toLocalInput = (value: string) =>
  new Intl.DateTimeFormat("sv-SE", { timeZone: ZONE, dateStyle: "short", timeStyle: "short" })
    .format(new Date(value))
    .replace(" ", "T");
export const fromLocalInput = (value: string) => `${value}:00${OFFSET}`;

export const rupees = ({ amount }: Money) =>
  `LKR ${(amount / 100).toLocaleString("en-US", { maximumFractionDigits: 2 })}`;

export const duration = (minutes: number) =>
  `${Math.floor(minutes / 60)}h ${String(minutes % 60).padStart(2, "0")}m`;

export const count = (n: number, one: string) =>
  `${n.toLocaleString("en-US")} ${one}${n === 1 ? "" : "s"}`;

/** The core API's poster path on this portal, which passes it through. */
export const posterSrc = (url: string) => url.replace("/v1/posters/", "/posters/");

/** One entry for each of the last days, so a day without sales is a gap and isn’t left out. */
export function everyDay<T extends { key: string }>(
  rows: T[],
  days: number,
  empty: (key: string) => T,
  now = Date.now(),
) {
  const found = new Map(rows.map((row) => [row.key, row]));
  return Array.from({ length: days }, (_, i) => {
    const key = dayKey(new Date(now - (days - 1 - i) * 24 * 60 * 60 * 1000));
    return found.get(key) ?? empty(key);
  });
}

export function groupByDay<T extends { starts_at: string }>(items: T[]) {
  return [...Map.groupBy(items, (item) => dayKey(item.starts_at))];
}

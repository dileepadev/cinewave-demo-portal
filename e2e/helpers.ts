import { expect, type Page } from "@playwright/test";

export async function useDemo(page: Page, role: "customer" | "staff" = "customer") {
  await page.goto("/sign-in");
  const name = role === "staff" ? "Look around as staff" : "Use demo account";
  await page.getByRole("button", { name }).click();
  await expect(page).not.toHaveURL(/sign-in/);
}

/** Opens the last showtime of the first movie, which nobody else is likely to use. */
export async function openSeats(page: Page) {
  await page.goto("/");
  await page.getByRole("link", { name: "All times" }).click();
  await page.locator('a[href^="/showtimes/"]').last().click();
  await expect(page.getByText("Choose your seats")).toBeVisible();
}

export const pick = (page: Page, seat: string) =>
  page.locator(`label:has(input[value="${seat}"])`).click();

export async function chooseSeats(page: Page, count: number) {
  const names: string[] = [];
  const free = page.locator('input[name="seat"]:enabled:not(:checked)');
  for (let i = 0; i < count; i++) {
    const seat = free.last();
    names.push((await seat.getAttribute("value"))!);
    await pick(page, names.at(-1)!);
  }
  return names;
}

import { expect, test, type Page } from "@playwright/test";
import { useDemo } from "./helpers";

async function say(page: Page, message: string) {
  await page.getByLabel("Message to CineAgent").fill(message);
  await page.getByRole("button", { name: "Send" }).click();
}

test("CineAgent holds seats only after a yes", async ({ page }) => {
  await useDemo(page);
  // A seat that is free at the next showtime
  await page.goto("/");
  await page.locator('a[href^="/showtimes/"]').first().click();
  const movie = (await page.getByRole("heading", { level: 1 }).textContent())!;
  const free = page.locator('input[name="seat"]:enabled');
  const seat = (await free.last().getAttribute("value"))!;

  await page.getByRole("link", { name: "CineAgent" }).click();
  await say(page, `Hold ${seat} for ${movie}`);
  await expect(page.getByRole("region", { name: "Hold 1 seat" })).toContainText(`Seat ${seat}`);
  await page.getByRole("button", { name: "Decline" }).click();
  await expect(page.getByText("I didn't change anything")).toBeVisible();

  await say(page, `Hold ${seat} for ${movie}`);
  await page.getByRole("button", { name: "Confirm" }).click();
  await page
    .getByRole("log")
    .getByRole("link", { name: /^Pay LKR/ })
    .click();
  await expect(page.getByRole("heading", { name: "Checkout" })).toBeVisible();
  await expect(page.getByText(seat, { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Let the seats go" }).click();
  await page.getByRole("button", { name: "Let them go" }).click();

  // The chat is kept, and can be deleted
  await page.goto("/chat");
  const title = `Hold ${seat} for ${movie}`;
  await page.getByRole("button", { name: title, exact: true }).click();
  await expect(page.getByRole("log")).toContainText("held for ten minutes");
  await page.getByRole("button", { name: `Delete the chat “${title}”` }).click();
  await expect(page.getByRole("button", { name: title, exact: true })).toHaveCount(0);
});

test("the chat opens on other pages", async ({ page }) => {
  await useDemo(page);
  await page.goto("/about");
  await page.getByRole("button", { name: "Ask CineAgent" }).click();
  const chat = page.getByRole("dialog", { name: "CineAgent" });
  await chat.getByRole("button", { name: "What's showing?" }).click();
  await expect(chat.getByText("Showing now:")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(chat).toHaveCount(0);
});

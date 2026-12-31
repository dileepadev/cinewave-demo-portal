import { expect, test } from "@playwright/test";
import { chooseSeats, openSeats, pick, useDemo } from "./helpers";

test("a visitor signs in, books, pays, gets a ticket and cancels it", async ({ page }) => {
  await openSeats(page);
  const seats = await chooseSeats(page, 2);
  await page.getByRole("button", { name: "Continue to checkout" }).click();

  // The seats survive signing in
  await page.getByRole("button", { name: "Use demo account" }).click();
  await expect(page.getByText(/^2 seats: /)).toBeVisible();
  await page.getByRole("button", { name: "Continue to checkout" }).click();

  await expect(page.getByRole("heading", { name: "Checkout" })).toBeVisible();
  await expect(page.getByRole("timer")).toHaveText(/^(10:00|9:\d\d)$/);

  await page.getByRole("button", { name: /^Pay LKR/ }).click();
  await page.getByRole("button", { name: "Decline the payment" }).click();
  await expect(page.getByRole("heading", { name: /didn’t go through/ })).toBeVisible();
  await page.getByRole("link", { name: "Back to checkout" }).click();

  await page.getByRole("button", { name: /^Pay LKR/ }).click();
  await page.getByRole("button", { name: /^Approve/ }).click();
  await expect(page.getByRole("heading", { name: /You’re going to see/ })).toBeVisible();
  const reference = (await page.getByText(/^CW-\w{8}$/).textContent())!;

  await page.getByRole("link", { name: "My tickets" }).first().click();
  const ticket = page.getByRole("article").filter({ hasText: reference });
  for (const seat of seats) await expect(ticket).toContainText(seat);
  await ticket.getByRole("button", { name: "Cancel booking" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Cancel booking" }).click();
  await expect(ticket).toHaveCount(0);
  await expect(page.getByText(/^Cancelled, refund/).first()).toBeVisible();
});

test("a taken seat can't be booked again", async ({ page, browser }) => {
  await useDemo(page);
  await openSeats(page);
  const address = page.url();
  const [seat] = await chooseSeats(page, 1);

  const other = await (await browser.newContext()).newPage();
  await useDemo(other);
  await other.goto(address);
  await pick(other, seat!);
  await other.getByRole("button", { name: "Continue to checkout" }).click();
  await expect(other.getByRole("heading", { name: "Checkout" })).toBeVisible();

  await page.getByRole("button", { name: "Continue to checkout" }).click();
  await expect(page.locator(`input[value="${seat}"]`)).toBeDisabled();
  await expect(page.getByText("Choose your seats")).toBeVisible();

  await other.getByRole("button", { name: "Let the seats go" }).click();
  await other.getByRole("button", { name: "Let them go" }).click();
  await expect(other.getByRole("heading", { name: "These seats are free again" })).toBeVisible();
});

test("someone creates an account, uses it and deletes it", async ({ page }) => {
  await page.goto("/sign-up");
  const email = `e2e-${Date.now()}@example.com`;
  await page.getByLabel("Name").fill("Test Visitor");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill("wavy popcorn lighthouse 88");
  await page.getByRole("button", { name: "Create account" }).click();
  await page.getByRole("link", { name: "Test Visitor" }).click();
  await expect(page.getByText(/This account is deleted on/)).toBeVisible();

  await page.getByLabel("Name").fill("New Name");
  await page.getByRole("button", { name: "Save name" }).click();
  await expect(page.getByText("Name saved.")).toBeVisible();

  await page.getByRole("button", { name: "Delete account" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Delete account" }).click();
  await expect(page.getByText("Your account and your personal data are deleted.")).toBeVisible();
  await page.goto("/account");
  await expect(page).toHaveURL(/sign-in/);
});

test("a wrong password says so and keeps the email", async ({ page }) => {
  await page.goto("/sign-in");
  await page.getByLabel("Email").fill("nobody@example.com");
  await page.getByLabel("Password").fill("wrong password");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page.getByText("The email or password is wrong.")).toBeVisible();
  await expect(page.getByLabel("Email")).toHaveValue("nobody@example.com");
});

import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { openSeats, useDemo } from "./helpers";

async function check(page: Page, where: string) {
  const { violations } = await new AxeBuilder({ page }).analyze();
  const found = violations.map(
    (v) => `${where}: ${v.id} ${v.nodes.map((n) => n.target).join(", ")}`,
  );
  expect(found).toEqual([]);
  const wide = await page.evaluate(() => {
    const root = document.documentElement;
    return root.scrollWidth > root.clientWidth;
  });
  expect(wide, `${where} scrolls sideways`).toBe(false);
}

for (const colorScheme of ["light", "dark"] as const) {
  for (const width of [375, 1280]) {
    test(`pages are accessible and fit, ${colorScheme} at ${width}`, async ({ browser }) => {
      const context = await browser.newContext({
        colorScheme,
        viewport: { width, height: 800 },
        reducedMotion: "reduce",
      });
      const page = await context.newPage();
      const problems: string[] = [];
      page.on("console", (m) => m.type() === "error" && problems.push(m.text()));
      page.on("pageerror", (e) => problems.push(e.message));

      for (const path of ["/", "/about", "/privacy", "/terms", "/sign-in", "/sign-up"]) {
        await page.goto(path);
        await check(page, path);
      }
      await openSeats(page);
      await check(page, "seats");
      await useDemo(page, "staff");
      for (const path of [
        "",
        "/bookings",
        "/movies",
        "/movies/new",
        "/halls",
        "/halls/new",
        "/showtimes",
      ]) {
        await page.goto(`/admin${path}`);
        await check(page, `/admin${path}`);
      }
      for (const path of ["/tickets", "/account", "/chat"]) {
        await page.goto(path);
        await check(page, path);
      }
      // Also catches anything the content security policy blocks
      expect(problems).toEqual([]);
      await context.close();
    });
  }
}

test("staff pages stay closed to customers, and the demo staff can only look", async ({ page }) => {
  await page.goto("/admin");
  await expect(page).toHaveURL(/sign-in/);
  await useDemo(page);
  expect((await page.goto("/admin/bookings"))?.status()).toBe(404);

  await page.goto("/account");
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page.getByRole("link", { name: "Sign in" })).toBeVisible();
  await useDemo(page, "staff");
  await expect(page.getByText(/not change anything/)).toBeVisible();
  await page.goto("/admin/showtimes");
  await expect(page.getByRole("button", { name: "Add", exact: true })).toBeDisabled();
});

test("scripts can't read the session, and old addresses still work", async ({ page, request }) => {
  await useDemo(page);
  expect(await page.evaluate(() => document.cookie)).not.toContain("cw_access");
  await page.goto("/ai-agent");
  await expect(page).toHaveURL(/\/chat$/);
  const refused = await request.post("/api/chat", { data: { message: "hi" } });
  expect(refused.status()).toBe(403);
});

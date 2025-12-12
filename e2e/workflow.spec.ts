import { test, expect } from "@playwright/test";

test.describe.serial("Workflow UI", () => {
  test.beforeEach(async ({ request }) => {
    await request.post("/api/workflow/test/reset");
  });

  test("user can complete generation flow and save annotations", async ({ page }) => {
    await page.goto("/workflow/login");

    await page.getByLabel("Email").fill("user@example.com");
    await page.getByLabel("Password").fill("password");
    await page.getByRole("button", { name: /^sign in$/i }).click();

    await expect(page).toHaveURL(/\/workflow\/products/);

    await page.getByRole("link", { name: /^select$/i }).first().click();
    await expect(page).toHaveURL(/\/workflow\/prompt\?productId=/);

    await page.getByLabel(/your prompt/i).fill("Bright studio lighting");
    await page.getByRole("button", { name: /submit generation request/i }).click();

    await expect(page).toHaveURL(/\/workflow\/workspace\//);

    await expect(page.getByText(/queued|processing|completed/i)).toBeVisible();
    await expect(page.getByText(/completed/i)).toBeVisible({ timeout: 15000 });

    await expect(page.getByRole("img", { name: /generated thumbnail/i }).first()).toBeVisible();

    await page.getByRole("button", { name: /^add$/i }).click();
    await page.getByRole("button", { name: /^save$/i }).click();

    await expect(page.getByText(/shapes: 1/i)).toBeVisible();

    await expect(
      page.getByRole("link", { name: /download selected/i })
    ).toBeVisible();
  });

  test("reviewer can approve a pending request", async ({ page }) => {
    await page.goto("/workflow/login");
    await page.getByLabel("Email").fill("user@example.com");
    await page.getByLabel("Password").fill("password");
    await page.getByRole("button", { name: /^sign in$/i }).click();

    await page.getByRole("link", { name: /^select$/i }).first().click();
    await page.getByRole("button", { name: /submit generation request/i }).click();

    await page.getByRole("button", { name: /log out/i }).click();
    await expect(page).toHaveURL(/\/workflow\/login/);

    await page.getByLabel("Email").fill("reviewer@example.com");
    await page.getByLabel("Password").fill("password");
    await page.getByRole("button", { name: /^sign in$/i }).click();

    await page.goto("/workflow/admin/approvals");
    await expect(page.getByRole("heading", { name: /approvals/i })).toBeVisible();

    await page.getByLabel(/reviewer comment/i).fill("Approved in smoke test");
    await page.getByRole("button", { name: /^approve$/i }).click();

    await expect(page.getByText(/approved/i)).toBeVisible();
    await expect(page.getByText(/approved in smoke test/i)).toBeVisible();
  });
});

import { expect, type Page, test } from "@playwright/test";

/**
 * The sample inspections: every result comes from the site's static files. The site has no API
 * since December 2026, so nothing here may leave the site's own origin.
 */

async function openSample(page: Page, sample: string) {
  await page.goto(`/app/new?sample=${sample}`);
  await expect(page.getByTestId("sample-result")).toHaveAttribute("data-sample", sample, { timeout: 20_000 });
  const result = page.getByTestId("inspection-result");
  await expect(result).toBeVisible({ timeout: 20_000 });
  return result;
}

/** Every request the page makes to another origin than the site's own. */
function outsideRequests(page: Page, origin: string): string[] {
  const outside: string[] = [];
  page.on("request", (request) => {
    const url = new URL(request.url());
    if (url.protocol.startsWith("http") && url.origin !== origin) outside.push(request.url());
  });
  return outside;
}

test("the samples page lists the samples and opens one", async ({ page }) => {
  await page.goto("/app/new");
  await expect(page.getByTestId("samples").locator("[data-sample]")).toHaveCount(6, { timeout: 20_000 });
  await page.locator('[data-sample="crates-ropes"]').click();
  await expect(page.getByTestId("sample-result")).toHaveAttribute("data-sample", "crates-ropes", { timeout: 20_000 });
  await page.getByTestId("all-samples").click();
  await expect(page.getByTestId("samples-page")).toBeVisible();
});

test("a sample goes from its result to its proven fix with nothing but static files", async ({ page, baseURL }) => {
  const outside = outsideRequests(page, new URL(baseURL ?? "http://localhost:3000").origin);
  await page.setViewportSize({ width: 390, height: 844 });
  const result = await openSample(page, "crates-ropes");
  await expect(result).toHaveAttribute("data-state", "fails");
  await expect(page.getByTestId("main-problem")).not.toHaveText("");
  await expect(page.getByTestId("reading-summary")).toBeVisible();
  await expect(page.getByTestId("correct-reading")).toHaveCount(0);

  await page.getByTestId("open-simulation").click();
  await expect(page.getByTestId("simulation-panel")).toBeVisible();
  await expect(page.getByTestId("situation-reason")).not.toHaveText("");
  await expect(page.getByTestId("try-another")).toHaveCount(0);

  await page.getByTestId("apply-fix").click();
  await expect(result).toHaveAttribute("data-variant", "fixed", { timeout: 20_000 });
  await expect(result).toHaveAttribute("data-state", "approved");
  await expect(page.getByTestId("fix-changes")).toBeVisible();
  expect(outside).toEqual([]);
});

test("the three verdict states, from the sample photos", async ({ page }) => {
  for (const [sample, state] of [
    ["steel-racks", "holds_noncompliant"],
    ["lumber-straps", "fails"],
  ] as const) {
    const result = await openSample(page, sample);
    await expect(result).toHaveAttribute("data-state", state);
  }
  // Approved: the concrete pipes once straps go over them (as photographed, chains only, they fail).
  const pipes = await openSample(page, "concrete-pipes");
  await expect(pipes).toHaveAttribute("data-state", "fails");
  await page.getByTestId("apply-fix").click();
  await expect(pipes).toHaveAttribute("data-variant", "fixed", { timeout: 20_000 });
  await expect(pipes).toHaveAttribute("data-state", "approved");
});

test("switching country re-reads only the stored rules: same simulation, another checklist", async ({ page, baseURL }) => {
  const outside = outsideRequests(page, new URL(baseURL ?? "http://localhost:3000").origin);
  // The concrete pipes as photographed: chains only, they leave the bed in every situation.
  const result = await openSample(page, "concrete-pipes");
  await expect(result).toHaveAttribute("data-country", "BR");
  await expect(result).toHaveAttribute("data-state", "fails");
  await expect(page.getByTestId("theme-securing")).toContainText("CONTRAN 945");
  const passed = await result.getAttribute("data-passed");

  await page.getByTestId("country-US").click();
  await expect(result).toHaveAttribute("data-country", "US");
  await expect(result).toHaveAttribute("data-passed", passed ?? "0");
  await expect(page.getByTestId("theme-securing")).toContainText("FMCSA 393");
  await page.getByTestId("theme-securing").click();
  // Round pipes need chocks under 49 CFR 393.106(c)(1).
  await expect(page.locator('[data-check="rolling_articles"]')).toHaveAttribute("data-mark", "fail");

  await page.getByTestId("country-EU").click();
  await expect(result).toHaveAttribute("data-country", "EU");
  await expect(result).toHaveAttribute("data-passed", passed ?? "0");
  await expect(page.getByTestId("theme-securing")).toContainText("2014/47");
  await expect(page.locator('[data-check="eu_sideways"]')).toHaveAttribute("data-deficiency", "dangerous");
  expect(outside).toEqual([]);
});

test("the pages of the old app lead to the examples, and the old site pages to the home page", async ({ page }) => {
  for (const [from, to] of [
    ["/app", "/app/examples"],
    ["/app/sign-in", "/app/examples"],
    ["/app/org/inspections", "/app/examples"],
    ["/app/explorer", "/app/examples"],
    ["/pt-BR/app/admin", "/pt-BR/app/examples"],
    ["/contact", "/"],
    ["/verify/SC-5GM4-T7N3", "/"],
  ] as const) {
    await page.goto(from);
    expect(new URL(page.url()).pathname, from).toBe(to);
  }
});

test("no page asks another origin for anything", async ({ page, baseURL }) => {
  const outside = outsideRequests(page, new URL(baseURL ?? "http://localhost:3000").origin);
  for (const path of ["/", "/app/examples", "/app/new", "/app/scenarios/emergency-braking", "/methodology", "/privacy", "/pt-BR"]) {
    await page.goto(path);
    await page.waitForLoadState("networkidle").catch(() => undefined);
  }
  expect(outside).toEqual([]);
});

import { readFileSync } from "node:fs";
import path from "node:path";

import { expect, test } from "@playwright/test";

import { DEMO_IDS, type DemoRun, VARIANTS } from "../lib/demo";
import { parityDifferences, type ParitySummary, paritySummary } from "../lib/live/parity";

/**
 * Browser against server: the live lab steps each demo run with MuJoCo WebAssembly in headless
 * Chromium, and its result must match the result the server computed for the same run
 * (`public/demo/*.json`, written by `backend/scripts/precompute_demo.py`) within the tolerance
 * documented in `lib/live/parity.ts` and docs/validation.md.
 */

type LabResult = ParitySummary & { source: "browser" | "server"; run_ms: number };

function serverSummary(id: string, variant: string): ParitySummary {
  const file = path.join(__dirname, "..", "public", "demo", `${id}.${variant}.json`);
  return paritySummary((JSON.parse(readFileSync(file, "utf8")) as DemoRun).result);
}

for (const id of DEMO_IDS) {
  for (const variant of VARIANTS) {
    test(`${id} (${variant}): the browser run matches the server`, async ({ page }) => {
      await page.goto(`/app/lab/${id}?variant=${variant}`);
      const lab = page.locator("[data-lab-state]");
      await expect(lab).toHaveAttribute("data-lab-state", "ready", { timeout: 45_000 });

      const result = JSON.parse((await lab.getAttribute("data-lab-result")) ?? "null") as LabResult | null;
      expect(result, "the lab publishes its result").not.toBeNull();
      // The numbers must come from MuJoCo WebAssembly, not from the server fallback.
      expect(result?.source).toBe("browser");
      expect(parityDifferences(result as ParitySummary, serverSummary(id, variant))).toEqual([]);
    });
  }
}

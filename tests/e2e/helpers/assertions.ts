import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

export function attachConsoleAndErrorWatchers(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (err) => {
    errors.push(`pageerror: ${err.message}`);
  });
  page.on("console", (msg) => {
    if (msg.type() === "error") {
      errors.push(`console.error: ${msg.text()}`);
    } else if (
      msg.type() === "warning" &&
      msg.text().toLowerCase().includes("hydration")
    ) {
      errors.push(`hydration warning: ${msg.text()}`);
    }
  });
  return errors;
}

export async function runAxeCheck(page: Page, contextLabel: string) {
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa"])
    .analyze();

  expect(
    results.violations,
    `Accessibility violations (${contextLabel}): ${JSON.stringify(
      results.violations.map((v) => ({
        id: v.id,
        impact: v.impact,
        nodes: v.nodes.length,
      })),
    )}`,
  ).toEqual([]);
}

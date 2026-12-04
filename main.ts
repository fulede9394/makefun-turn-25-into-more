// Turn $25 Into More in 7 Days: One Line — entry generator.
// Writes a single one-line plan to entry.txt in the output directory
// make.fun provides, and validates it against the sealed gate first.

import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

// The plan and its limits live in one config object, so the entry,
// its length cap and the output name are easy to audit together.
const planConfig = {
  // One line, one plan: flip five thrift-store mugs in a week.
  // $25 buys 5 mugs at $5; list at $15 by Tuesday, cut to $10 Friday.
  plan:
    "Buy 5 thrift-store mugs at $5 each ($25 total), clean and photograph them Monday, list all five at $15 on Facebook Marketplace by Tuesday, cut unsold ones to $10 on Friday: $75 if all sell, $50 even if two never move.",
  fileName: "entry.txt",
  minChars: 1,
  maxChars: 240,
};

// Counts code points rather than UTF-16 units, matching how the
// sealed gate measures length for any non-ASCII characters.
function countChars(text: string): number {
  return [...text].length;
}

// A valid entry is non-blank, within the length cap, and exactly one
// line: no newline characters anywhere in the text. The gate counts
// characters, so a stray newline would fail it even at the right length.
function validate(text: string): boolean {
  if (countChars(text) < planConfig.minChars) return false;
  if (countChars(text) > planConfig.maxChars) return false;
  if (text.trim().length === 0) return false;
  if (text.includes("\n") || text.includes("\r")) return false;
  return true;
}

async function buildPlan(): Promise<string> {
  const plan = planConfig.plan;
  if (!validate(plan)) {
    throw new Error("Entry failed validation: check length and single line");
  }
  return plan;
}

async function main(): Promise<void> {
  const outDir =
    process.env.MAKEFUN_OUTPUT_DIR ??
    process.env.OUTPUT_DIR ??
    "/output";
  const text = await buildPlan();
  await mkdir(outDir, { recursive: true });
  await writeFile(join(outDir, planConfig.fileName), text, "utf8");
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});

// The Empty Mug Texts at 3PM -- a different mug from the last one.
//
// Where the earlier mug issued a dare, this one is passive-aggressive
// in the way of a coworker who has been reheated twice and forgotten
// both times (a very specific, very real office crime). The 3:04pm
// timestamp matters: four minutes past the hour is when the slump
// officially wins. It ends by begging, then immediately undermines
// itself with "(much)", because a mug that has watched you all day
// cannot quite commit to not judging.
//
// Deterministic by construction: the message is a constant, validated
// against the 160-character cap before writing, and every run
// produces byte-for-byte the same `entry.txt`.

import { mkdirSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";

/** Bounty cap for this entry, in characters. */
const MAX_LENGTH = 160;

/** The entry itself. Kept verbatim; do not reword or re-punctuate. */
const TEXT =
  "3:04pm. your mug again. warmed twice, forgotten twice. third time, actually drink before we both go cold. begging, not judging (much).";

/**
 * Reject anything that would break the format before it reaches disk:
 * empty text, line breaks, control characters, stray surrounding
 * whitespace, or a message over the character cap.
 */
function validateText(text: string): void {
  if (!text.trim()) throw new Error("Text must not be empty.");
  if (text !== text.trim())
    throw new Error("Text must not have leading or trailing whitespace.");
  if (/[\r\n]/.test(text)) throw new Error("Text must be a single line.");
  // eslint-disable-next-line no-control-regex
  if (/[\u0000-\u001f\u007f]/.test(text))
    throw new Error("Text must not contain control characters.");
  if (text.length > MAX_LENGTH)
    throw new Error(`Text is ${text.length} characters; the limit is ${MAX_LENGTH}.`);

}

/**
 * Output directory: $OUTPUT_DIR wins, then $MAKEFUN_OUTPUT_DIR, then
 * the conventional `/output`. Blank values count as unset so a stray
 * empty export cannot redirect the entry into the working directory.
 */
function resolveOutputDir(env: NodeJS.ProcessEnv): string {
  for (const candidate of [env.OUTPUT_DIR, env.MAKEFUN_OUTPUT_DIR]) {
    const trimmed = candidate?.trim();
    if (trimmed) return trimmed;
  }
  return "/output";
}

/** Atomic write via a sibling temp file, so no run can leave a torn entry. */
function writeEntry(outputDir: string, text: string): string {
  mkdirSync(outputDir, { recursive: true });
  const target = join(outputDir, "entry.txt");
  const temp = join(outputDir, ".entry.txt.tmp");
  writeFileSync(temp, `${text}\n`, "utf8");
  renameSync(temp, target);
  return target;
}

function main(): void {
  validateText(TEXT);
  const outputPath = writeEntry(resolveOutputDir(process.env), TEXT);
  console.log(`Wrote ${TEXT.length}-character text to ${outputPath}`);
}

main();

// make.fun entry — "The Funniest Thing Your Phone Would Say"
// Bounty: u-rainaaprilia-the-funniest-thing-your-phone-would-say-19233aef
// Prize: $2 USDC. The program writes exactly one line to entry.txt.
//
// The joke: a phone that has been dropped face-down, left at 4% battery,
// and buried under 312 unread messages should be the one complaining.
// The turn is that the phone is the one apologising — and it apologises
// by switching on Low Power Mode, its own gesture of surrender. Every
// detail in the line belongs to a phone (battery, unread messages, Low
// Power Mode), and the owner caused all of it, so the turn is earned.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

const LINE =
  "You dropped me face-down again — I have 4% battery, 312 unread messages, and somehow I'm still the one apologizing with Low Power Mode on.";

function main(): void {
  // Validate the line before writing anything.
  if (LINE.trim().length === 0) throw new Error("line is empty");
  if (LINE.includes("\n") || LINE.includes("\r")) {
    throw new Error("line must be exactly one line");
  }
  if (LINE.length < 1 || LINE.length > 200) {
    throw new Error(`line must be 1-200 chars, got ${LINE.length}`);
  }
  const bytes = Buffer.from(LINE, "utf8");
  if (bytes.toString("utf8") !== LINE) {
    throw new Error("line failed UTF-8 round-trip");
  }
  // The em dash is 3 UTF-8 bytes, so 138 chars = 140 bytes. Pin it down so
  // any accidental edit to the line fails loudly instead of silently.
  if (bytes.length !== 140) {
    throw new Error(`line must be 140 UTF-8 bytes, got ${bytes.length}`);
  }

  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  const outPath = join(outDir, "entry.txt");
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, bytes);

  // Read-back assert: the bytes on disk must be byte-identical to the
  // validated line — no trailing newline, no encoding drift.
  const written = readFileSync(outPath);
  if (!written.equals(bytes)) {
    throw new Error("read-back mismatch: entry.txt differs from the line");
  }
  // Final guards on what actually landed on disk: still one line, and no
  // trailing newline snuck in through the write path.
  const text = written.toString("utf8");
  if (text !== LINE) throw new Error("read-back UTF-8 mismatch");
  if (text.endsWith("\n") || text.endsWith("\r")) {
    throw new Error("entry.txt must not end with a newline");
  }
  console.log(`wrote ${LINE.length} chars / ${written.length} bytes to ${outPath}`);
}

main();

#!/usr/bin/env node
/**
 * Zero-dependency single entry for the write-notes-like-deepseek validators.
 * Run from the host project root. Resolves sibling scripts from this file,
 * so no fixed install path or npx/tsx download is needed.
 *
 * Usage: node <skill-dir>/scripts/notes.mjs <verify|archive|anchors|board> [args...]
 */
import { spawnSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));

const COMMANDS = {
  verify: [
    "verify-agent-note-tree.ts",
    "verify-agent-note-format.ts",
    "verify-archived-agent-notes.ts",
  ],
  "verify-tree": ["verify-agent-note-tree.ts"],
  "verify-format": ["verify-agent-note-format.ts"],
  "verify-archived": ["verify-archived-agent-notes.ts"],
  archive: ["archive-agent-note.ts"],
  anchors: ["check-note-anchors.ts"],
  board: ["build-board.ts"],
};

const ALIASES = {
  "verify-notes": "verify",
  "verify-agent-note-tree": "verify-tree",
  "verify-agent-note-format": "verify-format",
  "verify-archived-agent-notes": "verify-archived",
  "archive-agent-note": "archive",
  "check-anchors": "anchors",
  "build-board": "board",
};

const USAGE = `Usage:
  node <skill-dir>/scripts/notes.mjs verify
  node <skill-dir>/scripts/notes.mjs archive <note> [--superseded-by <note>]
  node <skill-dir>/scripts/notes.mjs anchors
  node <skill-dir>/scripts/notes.mjs board --init board.html "项目决策看板"

Run from the host project root. The Skill path is derived from this script.
Requires Node.js >=22.18 (built-in TypeScript type stripping); no npx/tsx.`;

const [requested, ...args] = process.argv.slice(2);
if (!requested || requested === "--help" || requested === "-h" || requested === "help") {
  console.log(USAGE);
  process.exit(requested ? 0 : 1);
}

const command = ALIASES[requested] ?? requested;
const scripts = COMMANDS[command];
if (!scripts) {
  console.error(`notes.mjs: unknown command "${requested}"\n`);
  console.log(USAGE);
  process.exit(2);
}

if (!process.features.typescript) {
  console.error(
    `notes.mjs: Node.js >=22.18 is required for built-in TypeScript type stripping (current ${process.version}).`,
  );
  process.exit(1);
}

for (const script of scripts) {
  const result = spawnSync(process.execPath, [join(here, script), ...args], { stdio: "inherit" });
  if (result.error) {
    console.error(result.error.message);
    process.exit(1);
  }
  if (result.status !== 0) process.exit(result.status ?? 1);
}

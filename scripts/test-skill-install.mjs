import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, mkdirSync, readFileSync, readdirSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const repo = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const scratch = realpathSync(mkdtempSync(join(tmpdir(), 'notes-skill-install-')));
const env = { ...process.env, DISABLE_TELEMETRY: '1' };
delete env.AGENT_NOTE_ROOT;
delete env.AGENT_NOTE_ARCHIVE_BASE_REF;

function run(cwd, args, success = true) {
  const result = spawnSync('npx', ['--yes', ...args], { cwd, env, encoding: 'utf8' });
  if (result.error) throw result.error;
  assert.equal(result.status === 0, success, `${args.join(' ')}\n${result.stdout}\n${result.stderr}`);
  return result.stdout;
}

function runNode(cwd, args, success = true) {
  const result = spawnSync(process.execPath, args, { cwd, env, encoding: 'utf8' });
  if (result.error) throw result.error;
  assert.equal(result.status === 0, success, `node ${args.join(' ')}\n${result.stdout}\n${result.stderr}`);
  return result.stdout;
}

function runNodeStatus(cwd, args, status) {
  const result = spawnSync(process.execPath, args, { cwd, env, encoding: 'utf8' });
  if (result.error) throw result.error;
  assert.equal(result.status, status, `node ${args.join(' ')}\n${result.stdout}\n${result.stderr}`);
  return result;
}

try {
  for (const mode of ['symlink', 'copy']) {
    const host = join(scratch, mode);
    mkdirSync(host);
    // Deliberately omit --skill: discover the single skill from the repository root.
    const output = run(host, ['skills@1.7.1', 'add', repo, '--agent', 'codex', 'claude-code', '-y',
      ...(mode === 'copy' ? ['--copy'] : [])]);
    assert.match(output, /write-notes-like-deepseek/);

    const canonical = join(host, '.agents/skills/write-notes-like-deepseek');
    const claude = join(host, '.claude/skills/write-notes-like-deepseek');
    for (const installed of [canonical, claude]) {
      assert.deepEqual(readdirSync(installed).sort(), ['SKILL.md', 'assets', 'references', 'scripts', 'templates']);
      assert.deepEqual(readdirSync(join(installed, 'assets')), ['agent-notes-board.html']);
      assert.ok(existsSync(join(installed, 'templates/verify-notes.yml')));
      assert.equal(readFileSync(join(installed, 'SKILL.md'), 'utf8'),
        readFileSync(join(repo, 'skills/write-notes-like-deepseek/SKILL.md'), 'utf8'));
    }

    const noteDir = join(host, '.agents/notes/implemented/process');
    mkdirSync(noteDir, { recursive: true });
    const note = join(noteDir, '2026-10-07-install-check.md');
    writeFileSync(note, '# Agent Note: Install check\n\nStatus: implemented\n\n## Problem\nValidate installed paths.\n\n## Decision\nRun from the host project.\n\n## Alternatives considered\nRunning from the skill directory targets the wrong notes.\n\n## Consequences\nHost notes are checked.\n');
    const notes = join(canonical, 'scripts', 'notes.mjs');
    runNode(host, [notes, 'verify']);
    for (const command of ['verify-tree', 'verify-format', 'verify-archived', 'verify-notes',
      'verify-agent-note-tree', 'verify-agent-note-format', 'verify-archived-agent-notes']) {
      runNode(host, [notes, command]);
    }
    runNode(host, [notes, 'anchors']);
    runNode(host, [notes, 'check-anchors']);
    assert.match(runNode(host, [notes, '--help']), /Usage:/);
    assert.match(runNode(host, [notes, 'help']), /Usage:/);
    assert.match(runNodeStatus(host, [notes], 1).stdout, /Usage:/);
    assert.match(runNodeStatus(host, [notes, 'unknown-command'], 2).stderr, /unknown command "unknown-command"/);
    const gate = runNodeStatus(host, ['--import',
      'data:text/javascript,Object.defineProperty(process.features,"typescript",{value:false})',
      notes, 'verify'], 1);
    assert.match(gate.stderr, /Node\.js >=22\.18 is required/);
    // A broken host note must fail even though the installed skill has no notes.
    writeFileSync(note, readFileSync(note, 'utf8').replace('Status: implemented', 'Status: proposed'));
    runNode(host, [join(claude, 'scripts', 'notes.mjs'), 'verify'], false);
    runNode(host, [notes, 'verify-format'], false);
    writeFileSync(note, readFileSync(note, 'utf8').replace('Status: proposed', 'Status: implemented'));
    runNode(host, [notes, 'build-board', '--init', 'board.html', 'Install check']);
    assert.match(readFileSync(join(host, 'board.html'), 'utf8'), /Install check/);
    runNode(host, [notes, 'board', '--bundle', '.agents/notes', 'demo.html', 'Install check']);
    assert.match(readFileSync(join(host, 'demo.html'), 'utf8'), /Host notes are checked/);
    runNode(host, [notes, 'archive-agent-note', note]);
    runNode(host, [notes, 'verify']);
    runNode(host, [notes, 'verify-archived']);
    assert.ok(existsSync(join(host, '.agents/notes/archived/process/2026-10-07-install-check.md')));
    console.log(`ok: ${mode} installation, Codex/Claude paths, host validation, boards, archive`);
  }
} finally {
  rmSync(scratch, { recursive: true, force: true });
}

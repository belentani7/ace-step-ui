import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import test from 'node:test';

// AUDIT_ROOT lets the same unchanged test evaluate an isolated base or candidate.
// When installed under tests/, npm test supplies the repository root as cwd.
const root = resolve(process.env.AUDIT_ROOT || process.cwd());
const workflow = readFileSync(resolve(root, '.github/workflows/ci.yml'), 'utf8');

test('the main CI workflow runs for pull requests', () => {
  const trigger = workflow.match(/^on:\s*\[([^\]]+)\]/m);
  assert.ok(trigger, 'CI must declare its event triggers');
  const events = trigger[1].split(',').map((event) => event.trim());
  assert.ok(events.includes('pull_request'), 'pull_request must trigger the main CI workflow');
});

test('CI validates the canonical catalog after installing dependencies', () => {
  const install = workflow.indexOf('run: npm ci');
  const validate = workflow.indexOf('run: node scripts/validate-catalog.mjs');
  assert.ok(install >= 0, 'CI must install the locked dependencies');
  assert.ok(validate > install, 'the catalog validator must run after npm ci');
});

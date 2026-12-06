import assert from 'node:assert/strict';
import { mkdtemp, readFile, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';

async function loadBundle() {
  try {
    return await import('../src/bundle.mjs');
  } catch (error) {
    assert.fail(`bundle writer is not implemented: ${error.message}`);
  }
}

test('writes publish cards only for an auto-publish decision', async () => {
  const { writeDecisionBundle } = await loadBundle();
  const root = await mkdtemp(join(tmpdir(), 'xhs-bundle-'));
  const decision = {
    id: 7,
    fingerprint: 'abc123',
    route: 'auto_publish',
    autoPublish: true,
    reasons: [],
    cards: [
      { kind: 'cover', html: '<html>cover</html>' },
      { kind: 'evidence', html: '<html>evidence</html>' },
    ],
  };

  try {
    const result = await writeDecisionBundle(decision, root);
    assert.equal(result.directory, join(root, '7-abc123'));
    assert.deepEqual(await readdir(join(result.directory, 'cards')), [
      '01-cover.html',
      '02-evidence.html',
    ]);
    const manifest = JSON.parse(await readFile(join(result.directory, 'manifest.json'), 'utf8'));
    assert.equal(manifest.route, 'auto_publish');
    assert.equal(manifest.cardCount, 2);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('writes only a review manifest when publication is blocked', async () => {
  const { writeDecisionBundle } = await loadBundle();
  const root = await mkdtemp(join(tmpdir(), 'xhs-bundle-'));

  try {
    const result = await writeDecisionBundle({
      id: 8,
      fingerprint: 'held456',
      route: 'review',
      autoPublish: false,
      reasons: ['incomplete_context'],
      cards: [],
    }, root);
    assert.deepEqual(await readdir(result.directory), ['manifest.json']);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

import assert from 'node:assert/strict';
import { mkdtemp, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';

import { writeDecisionBundle } from '../src/bundle.mjs';

test('keeps a duplicate review bundle separate from the original publish bundle', async () => {
  const root = await mkdtemp(join(tmpdir(), 'xhs-bundle-collision-'));
  const common = { id: 7, fingerprint: 'abc123', reasons: [] };

  try {
    const published = await writeDecisionBundle({
      ...common,
      route: 'auto_publish',
      autoPublish: true,
      cards: [{ kind: 'cover', html: '<html>cover</html>' }],
    }, root);
    const held = await writeDecisionBundle({
      ...common,
      route: 'review',
      autoPublish: false,
      reasons: ['duplicate_story'],
      cards: [],
    }, root);

    assert.notEqual(held.directory, published.directory);
    assert.deepEqual(await readdir(join(published.directory, 'cards')), ['01-cover.html']);
    assert.deepEqual(await readdir(held.directory), ['manifest.json']);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

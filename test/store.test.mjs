import assert from 'node:assert/strict';
import test from 'node:test';

async function loadStore() {
  try {
    return await import('../src/store.mjs');
  } catch (error) {
    assert.fail(`story store is not implemented: ${error.message}`);
  }
}

test('stores the evidence record once for each content fingerprint', async () => {
  const { StoryStore } = await loadStore();
  const store = new StoryStore(':memory:');

  const candidate = {
    fingerprint: 'content-abc',
    sourceId: 'openai-codex-lead',
    originalUrl: 'https://x.com/example/status/1',
    evidenceSnapshot: 'evidence/status-1.png',
    capturedAt: '2026-08-24T01:00:00.000Z',
    route: 'review',
    reasons: ['incomplete_context'],
  };

  try {
    const first = store.enqueueStory(candidate);
    const second = store.enqueueStory(candidate);

    assert.equal(first.inserted, true);
    assert.equal(second.inserted, false);
    assert.equal(second.id, first.id);

    const saved = store.getByFingerprint(candidate.fingerprint);
    assert.deepEqual(saved, { id: first.id, ...candidate });
  } finally {
    store.close();
  }
});

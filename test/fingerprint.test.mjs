import assert from 'node:assert/strict';
import test from 'node:test';

async function loadFingerprint() {
  try {
    return await import('../src/fingerprint.mjs');
  } catch (error) {
    assert.fail(`fingerprint module is not implemented: ${error.message}`);
  }
}

test('normalizes tracking parameters while preserving distinct claims', async () => {
  const { createContentFingerprint } = await loadFingerprint();

  const first = createContentFingerprint({ originalUrl: 'https://x.com/example/status/1?utm_source=xhs', claimKey: 'Codex quota reset' });
  const second = createContentFingerprint({ originalUrl: 'https://x.com/example/status/1', claimKey: ' codex   quota RESET ' });
  const distinct = createContentFingerprint({ originalUrl: 'https://x.com/example/status/1', claimKey: 'Codex model release' });

  assert.equal(first, second);
  assert.notEqual(first, distinct);
});

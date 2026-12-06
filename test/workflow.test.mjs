import assert from 'node:assert/strict';
import test from 'node:test';

import { StoryStore } from '../src/store.mjs';

async function loadWorkflow() {
  try {
    return await import('../src/workflow.mjs');
  } catch (error) {
    assert.fail(`workflow is not implemented: ${error.message}`);
  }
}

function validCandidate() {
  return {
    sourceId: 'openai-codex-lead',
    originalUrl: 'https://x.com/example/status/42?utm_source=feed',
    claimKey: 'codex model release 42',
    evidenceSnapshot: 'evidence/status-42.png',
    capturedAt: '2026-08-24T01:00:00.000Z',
    contextComplete: true,
    sourceTrust: 99,
    newsScore: 91,
    translationChecked: true,
    eventType: 'model_release',
    roleScope: 'official_team',
    modality: 'confirmed',
    riskFlags: [],
    personName: 'Tibo',
    headline: 'Codex ships a new model',
    originalText: 'A new Codex model is available today.',
    translation: '\u65b0\u7248 Codex \u6a21\u578b\u4eca\u65e5\u4e0a\u7ebf\u3002',
    judgment: '\u8fd9\u662f\u5df2\u786e\u8ba4\u7684\u4ea7\u54c1\u53d1\u5e03\uff0c\u53ef\u4ee5\u81ea\u52a8\u53d1\u5e03\u3002',
    publishedAt: '2026-08-24 01:00 UTC',
    verificationStatus: '\u8eab\u4efd\u4e0e\u539f\u6587\u5df2\u6838\u9a8c',
    boundary: '\u5df2\u786e\u8ba4',
  };
}

test('processes a verified story once and blocks a duplicate from publishing again', async () => {
  const { processCandidate } = await loadWorkflow();
  const store = new StoryStore(':memory:');

  try {
    const first = processCandidate(validCandidate(), store);
    assert.equal(first.autoPublish, true);
    assert.equal(first.route, 'auto_publish');
    assert.equal(first.cards.length, 5);
    assert.equal(first.inserted, true);

    const duplicate = processCandidate(validCandidate(), store);
    assert.equal(duplicate.autoPublish, false);
    assert.equal(duplicate.route, 'review');
    assert.deepEqual(duplicate.reasons, ['duplicate_story']);
    assert.equal(duplicate.cards.length, 0);
    assert.equal(duplicate.inserted, false);
  } finally {
    store.close();
  }
});

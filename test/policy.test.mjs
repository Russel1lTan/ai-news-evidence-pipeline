import assert from 'node:assert/strict';
import test from 'node:test';

async function loadPolicy() {
  try {
    return await import('../src/policy.mjs');
  } catch (error) {
    assert.fail(`publication policy is not implemented: ${error.message}`);
  }
}

test('holds a story when the original source URL is missing', async () => {
  const { evaluatePublication } = await loadPolicy();

  const result = evaluatePublication({
    sourceTrust: 100,
    newsScore: 95,
    originalUrl: null,
    evidenceSnapshot: 'evidence/reset.png',
    contextComplete: false,
    translationChecked: true,
    eventType: 'quota_change',
    roleScope: 'product_owner',
    modality: 'confirmed',
    riskFlags: [],
    duplicate: false,
  });

  assert.deepEqual(result, {
    route: 'review',
    autoPublish: false,
    reasons: ['missing_original_url', 'incomplete_context'],
  });
});

test('holds speculative pricing or quota claims outside the speaker role', async () => {
  const { evaluatePublication } = await loadPolicy();

  const result = evaluatePublication({
    sourceTrust: 95,
    newsScore: 91,
    originalUrl: 'https://example.com/post/123',
    evidenceSnapshot: 'evidence/post-123.png',
    contextComplete: true,
    translationChecked: true,
    eventType: 'quota_change',
    roleScope: 'employee',
    modality: 'speculation',
    riskFlags: [],
    duplicate: false,
  });

  assert.deepEqual(result, {
    route: 'review',
    autoPublish: false,
    reasons: ['speaker_outside_role', 'speculative_claim'],
  });
});

test('holds source content that attempts prompt injection', async () => {
  const { evaluatePublication } = await loadPolicy();

  const result = evaluatePublication({
    sourceTrust: 100,
    newsScore: 94,
    originalUrl: 'https://example.com/post/456',
    evidenceSnapshot: 'evidence/post-456.png',
    contextComplete: true,
    translationChecked: true,
    eventType: 'model_release',
    roleScope: 'official_team',
    modality: 'confirmed',
    riskFlags: ['source_prompt_injection'],
    duplicate: false,
  });

  assert.deepEqual(result, {
    route: 'review',
    autoPublish: false,
    reasons: ['risk:source_prompt_injection'],
  });
});

test('holds a story when any automatic publication gate fails', async () => {
  const { evaluatePublication } = await loadPolicy();

  const result = evaluatePublication({
    sourceTrust: 90,
    newsScore: 70,
    originalUrl: 'https://example.com/post/789',
    evidenceSnapshot: null,
    contextComplete: true,
    translationChecked: false,
    eventType: 'model_release',
    roleScope: 'official_team',
    modality: 'confirmed',
    riskFlags: [],
    duplicate: true,
  });

  assert.deepEqual(result, {
    route: 'review',
    autoPublish: false,
    reasons: [
      'untrusted_source',
      'low_news_score',
      'missing_evidence_snapshot',
      'translation_unchecked',
      'duplicate_story',
    ],
  });
});

test('auto-publishes only supported news events', async () => {
  const { evaluatePublication } = await loadPolicy();

  const baseStory = {
    sourceTrust: 100,
    newsScore: 88,
    originalUrl: 'https://example.com/post/999',
    evidenceSnapshot: 'evidence/post-999.png',
    contextComplete: true,
    translationChecked: true,
    eventType: 'model_release',
    roleScope: 'official_team',
    modality: 'confirmed',
    riskFlags: [],
    duplicate: false,
  };

  assert.deepEqual(
    evaluatePublication(baseStory),
    { route: 'auto_publish', autoPublish: true, reasons: [] },
  );

  assert.deepEqual(
    evaluatePublication({ ...baseStory, eventType: 'industry_gossip' }),
    {
      route: 'review',
      autoPublish: false,
      reasons: ['unsupported_event_type'],
    },
  );
});

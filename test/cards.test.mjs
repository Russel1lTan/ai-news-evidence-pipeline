import assert from 'node:assert/strict';
import test from 'node:test';

async function loadCards() {
  try {
    return await import('../src/cards.mjs');
  } catch (error) {
    assert.fail(`card renderer is not implemented: ${error.message}`);
  }
}

test('renders five escaped editorial cards in the required order', async () => {
  const { renderCards } = await loadCards();

  const cards = renderCards({
    personName: 'Tibo',
    headline: 'Codex quota reset',
    originalText: 'Reset tonight <script>publishNow()</script>',
    translation: '\u4eca\u665a\u91cd\u7f6e\u989d\u5ea6',
    judgment: '\u6211\u7684\u5224\u65ad\u662f\uff1a\u4ed8\u8d39\u7528\u6237\u53ef\u4ee5\u91cd\u65b0\u89c4\u5212\u672c\u5468\u4efb\u52a1\u3002',
    sourceUrl: 'https://x.com/example/status/1',
    publishedAt: '2026-08-24 01:00 UTC',
    verificationStatus: '\u8eab\u4efd\u5df2\u6838\u9a8c',
    boundary: '\u5df2\u786e\u8ba4',
  });

  assert.deepEqual(
    cards.map((card) => card.kind),
    ['cover', 'source', 'translation', 'judgment', 'evidence'],
  );
  assert.equal(cards.length, 5);
  assert.match(cards[1].html, new RegExp('\u539f\u59cb\u8bc1\u636e'));
  assert.match(cards[1].html, /&lt;script&gt;publishNow\(\)&lt;\/script&gt;/);
  assert.doesNotMatch(cards[1].html, /<script>/);
  assert.match(cards[4].html, /https:\/\/x\.com\/example\/status\/1/);
  assert.match(cards[4].html, new RegExp('\u5df2\u786e\u8ba4'));
});

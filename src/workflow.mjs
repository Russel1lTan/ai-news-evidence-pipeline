import { renderCards } from './cards.mjs';
import { createContentFingerprint } from './fingerprint.mjs';
import { evaluatePublication } from './policy.mjs';

export function processCandidate(candidate, store) {
  const fingerprint = createContentFingerprint(candidate);
  const existing = store.getByFingerprint(fingerprint);

  if (existing) {
    return {
      fingerprint,
      id: existing.id,
      route: 'review',
      autoPublish: false,
      reasons: ['duplicate_story'],
      cards: [],
      inserted: false,
    };
  }

  const decision = evaluatePublication({ ...candidate, duplicate: false });
  const saved = store.enqueueStory({
    fingerprint,
    sourceId: candidate.sourceId,
    originalUrl: candidate.originalUrl,
    evidenceSnapshot: candidate.evidenceSnapshot,
    capturedAt: candidate.capturedAt,
    route: decision.route,
    reasons: decision.reasons,
  });

  return {
    fingerprint,
    id: saved.id,
    ...decision,
    cards: decision.autoPublish ? renderCards({ ...candidate, sourceUrl: candidate.originalUrl }) : [],
    inserted: saved.inserted,
  };
}

export function evaluatePublication(story) {
  const reasons = [];

  if (!story.originalUrl) reasons.push('missing_original_url');
  if (!story.contextComplete) reasons.push('incomplete_context');
  if (story.sourceTrust < 95) reasons.push('untrusted_source');
  if (story.newsScore < 80) reasons.push('low_news_score');
  if (!story.evidenceSnapshot) reasons.push('missing_evidence_snapshot');
  if (!story.translationChecked) reasons.push('translation_unchecked');
  if (story.duplicate) reasons.push('duplicate_story');

  const supportedEvents = new Set([
    'model_release',
    'feature_change',
    'pricing_change',
    'quota_change',
    'incident_update',
    'roadmap_statement',
  ]);
  if (!supportedEvents.has(story.eventType)) reasons.push('unsupported_event_type');

  const roleBoundEvent = ['pricing_change', 'quota_change'].includes(story.eventType);
  const authorizedRole = ['official_team', 'product_owner'].includes(story.roleScope);

  if (roleBoundEvent && !authorizedRole) {
    reasons.push('speaker_outside_role');
  }
  if (story.modality !== 'confirmed') reasons.push('speculative_claim');
  for (const flag of story.riskFlags ?? []) {
    reasons.push(`risk:${flag}`);
  }

  return {
    route: reasons.length > 0 ? 'review' : 'auto_publish',
    autoPublish: reasons.length === 0,
    reasons,
  };
}

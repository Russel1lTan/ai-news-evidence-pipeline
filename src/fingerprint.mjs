import { createHash } from 'node:crypto';

function normalizeUrl(originalUrl) {
  const url = new URL(originalUrl);
  url.hash = '';
  for (const key of [...url.searchParams.keys()]) {
    if (key.toLowerCase().startsWith('utm_')) url.searchParams.delete(key);
  }
  url.searchParams.sort();
  return url.toString();
}

export function createContentFingerprint({ originalUrl, claimKey }) {
  const normalizedUrl = normalizeUrl(originalUrl);
  const normalizedClaim = claimKey.trim().toLowerCase().replace(/\s+/g, ' ');
  return createHash('sha256').update(`${normalizedUrl}\n${normalizedClaim}`).digest('hex');
}

import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

export async function writeDecisionBundle(decision, outputRoot) {
  const routePrefix = decision.autoPublish ? '' : `${decision.route}-`;
  const directory = join(outputRoot, `${routePrefix}${decision.id}-${decision.fingerprint.slice(0, 12)}`);
  await mkdir(directory, { recursive: true });

  const manifest = {
    id: decision.id,
    fingerprint: decision.fingerprint,
    route: decision.route,
    autoPublish: decision.autoPublish,
    reasons: decision.reasons,
    cardCount: decision.cards.length,
  };
  await writeFile(
    join(directory, 'manifest.json'),
    `${JSON.stringify(manifest, null, 2)}\n`,
    'utf8',
  );

  if (decision.autoPublish) {
    const cardsDirectory = join(directory, 'cards');
    await mkdir(cardsDirectory, { recursive: true });
    await Promise.all(
      decision.cards.map((card, index) =>
        writeFile(
          join(cardsDirectory, `${String(index + 1).padStart(2, '0')}-${card.kind}.html`),
          card.html,
          'utf8',
        ),
      ),
    );
  }

  return { directory };
}

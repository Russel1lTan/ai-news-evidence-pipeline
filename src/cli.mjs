import { mkdir, readFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';

import { writeDecisionBundle } from './bundle.mjs';
import { StoryStore } from './store.mjs';
import { processCandidate } from './workflow.mjs';

async function main() {
  const candidatePath = resolve(process.argv[2] ?? 'examples/candidate.auto.json');
  const outputRoot = resolve(process.argv[3] ?? 'out');
  const databasePath = resolve(process.argv[4] ?? 'data/stories.sqlite');

  await mkdir(dirname(databasePath), { recursive: true });
  const candidate = JSON.parse(await readFile(candidatePath, 'utf8'));
  const store = new StoryStore(databasePath);

  try {
    const decision = processCandidate(candidate, store);
    const bundle = await writeDecisionBundle(decision, outputRoot);
    process.stdout.write(`${JSON.stringify({
      route: decision.route,
      autoPublish: decision.autoPublish,
      reasons: decision.reasons,
      bundle: bundle.directory,
    })}\n`);
  } finally {
    store.close();
  }
}

main().catch((error) => {
  process.stderr.write(`${error.stack ?? error.message}\n`);
  process.exitCode = 1;
});

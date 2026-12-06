# XHS AI Person Intelligence

A low-cost, evidence-first pipeline for a focused Xiaohongshu AI news account.

**Stack:** Node.js 24 (ES modules) · SQLite · `node:test`, with no runtime dependencies beyond Node.

![Running the tests and the pipeline twice](docs/images/pipeline.gif)

*Replay of real output. The 12 tests pass. The first run auto-publishes the example story, and the second run blocks it as a duplicate and routes it to human review. The pipeline produces a five-card set: cover, primary source, translation, judgement and evidence chain.*

## What is implemented

- Primary-source publication gates and role-scope checks
- Prompt-injection risk routing
- URL and claim deduplication
- SQLite evidence ledger
- Five-card 1080x1440 HTML output
- Publish bundles for green items and manifest-only review bundles for blocked items
- OpenClaw operating and staged-publication instructions

## Run

  npm test
  npm run process

The demo reads examples/candidate.auto.json, stores deduplication state in
data/stories.sqlite, and writes a bundle under out/.

Run the same candidate twice. The second run is routed to review as a duplicate.

## How it was built

Built with an AI coding agent (OpenAI Codex), working to my specification:

- the publication gates;
- the evidence-ledger design;
- the test cases.

I reviewed and accepted the result.

## Boundaries

This repository does not contain credentials and does not bypass Xiaohongshu
risk controls. The account owner must log in manually. Use seven days of draft
mode before enabling narrow automatic publishing.

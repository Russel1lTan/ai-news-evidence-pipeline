import { DatabaseSync } from 'node:sqlite';

export class StoryStore {
  constructor(databasePath) {
    this.database = new DatabaseSync(databasePath);
    this.database.exec(`
      CREATE TABLE IF NOT EXISTS stories (
        id INTEGER PRIMARY KEY,
        fingerprint TEXT NOT NULL UNIQUE,
        source_id TEXT NOT NULL,
        original_url TEXT NOT NULL,
        evidence_snapshot TEXT NOT NULL,
        captured_at TEXT NOT NULL,
        route TEXT NOT NULL,
        reasons_json TEXT NOT NULL
      )
    `);
    this.insertStatement = this.database.prepare(`
      INSERT OR IGNORE INTO stories (
        fingerprint,
        source_id,
        original_url,
        evidence_snapshot,
        captured_at,
        route,
        reasons_json
      ) VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    this.selectStatement = this.database.prepare(`
      SELECT * FROM stories WHERE fingerprint = ?
    `);
  }

  enqueueStory(story) {
    const result = this.insertStatement.run(
      story.fingerprint,
      story.sourceId,
      story.originalUrl,
      story.evidenceSnapshot,
      story.capturedAt,
      story.route,
      JSON.stringify(story.reasons),
    );
    const saved = this.getByFingerprint(story.fingerprint);
    return { inserted: Number(result.changes) === 1, id: saved.id };
  }

  getByFingerprint(fingerprint) {
    const row = this.selectStatement.get(fingerprint);
    if (!row) return null;
    return {
      id: Number(row.id),
      fingerprint: row.fingerprint,
      sourceId: row.source_id,
      originalUrl: row.original_url,
      evidenceSnapshot: row.evidence_snapshot,
      capturedAt: row.captured_at,
      route: row.route,
      reasons: JSON.parse(row.reasons_json),
    };
  }

  close() {
    this.database.close();
  }
}

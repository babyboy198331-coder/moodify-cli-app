import Database from "better-sqlite3";
import path from "path";
import os from "os";
import fs from "fs";
const DB_DIR = path.join(os.homedir(), ".moodify");
const DB_PATH = path.join(DB_DIR, "moods.db");
let _db = null;
export function getDb() {
    if (_db)
        return _db;
    if (!fs.existsSync(DB_DIR)) {
        fs.mkdirSync(DB_DIR, { recursive: true });
    }
    _db = new Database(DB_PATH);
    _db.pragma("journal_mode = WAL");
    _db.exec(`
    CREATE TABLE IF NOT EXISTS moods (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      mood_tag   TEXT    NOT NULL,
      score      INTEGER NOT NULL CHECK (score BETWEEN 1 AND 10),
      note       TEXT    NOT NULL DEFAULT '',
      created_at TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
    );
  `);
    return _db;
}
//# sourceMappingURL=schema.js.map
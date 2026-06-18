import { getDb } from "./schema.js";
import type { MoodEntry } from "../types.js";

export function insertMood(
  mood_tag: string,
  score: number,
  note: string
): MoodEntry {
  const db = getDb();
  const stmt = db.prepare(
    "INSERT INTO moods (mood_tag, score, note) VALUES (?, ?, ?)"
  );
  const info = stmt.run(mood_tag, score, note);
  return getMoodById(info.lastInsertRowid as number)!;
}

export function getMoodById(id: number): MoodEntry | undefined {
  return getDb()
    .prepare("SELECT * FROM moods WHERE id = ?")
    .get(id) as MoodEntry | undefined;
}

export function getRecentMoods(limit = 20): MoodEntry[] {
  return getDb()
    .prepare("SELECT * FROM moods ORDER BY created_at DESC LIMIT ?")
    .all(limit) as MoodEntry[];
}

export function getMoodsInRange(from: string, to: string): MoodEntry[] {
  return getDb()
    .prepare(
      "SELECT * FROM moods WHERE created_at BETWEEN ? AND ? ORDER BY created_at DESC"
    )
    .all(from, to) as MoodEntry[];
}

export function getStats(): {
  total: number;
  avg_score: number;
  top_mood: string;
  streak_days: number;
} {
  const db = getDb();

  const total = (
    db.prepare("SELECT COUNT(*) as cnt FROM moods").get() as { cnt: number }
  ).cnt;

  const avg_score =
    total > 0
      ? (
          db
            .prepare("SELECT AVG(score) as avg FROM moods")
            .get() as { avg: number }
        ).avg
      : 0;

  const top_mood =
    total > 0
      ? (
          db
            .prepare(
              "SELECT mood_tag FROM moods GROUP BY mood_tag ORDER BY COUNT(*) DESC LIMIT 1"
            )
            .get() as { mood_tag: string }
        ).mood_tag
      : "none";

  const streak_days = computeStreak(db);

  return { total, avg_score, top_mood, streak_days };
}

function computeStreak(db: ReturnType<typeof getDb>): number {
  const rows = db
    .prepare(
      "SELECT DISTINCT date(created_at) as day FROM moods ORDER BY day DESC"
    )
    .all() as { day: string }[];

  if (rows.length === 0) return 0;

  let streak = 1;
  for (let i = 0; i < rows.length - 1; i++) {
    const cur = new Date(rows[i].day);
    const next = new Date(rows[i + 1].day);
    const diffDays = Math.round(
      (cur.getTime() - next.getTime()) / (1000 * 60 * 60 * 24)
    );
    if (diffDays === 1) {
      streak++;
    } else {
      break;
    }
  }

  const today = new Date().toISOString().slice(0, 10);
  if (rows[0].day !== today) return 0;

  return streak;
}

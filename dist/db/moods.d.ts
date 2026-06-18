import type { MoodEntry } from "../types.js";
export declare function insertMood(mood_tag: string, score: number, note: string): MoodEntry;
export declare function getMoodById(id: number): MoodEntry | undefined;
export declare function getRecentMoods(limit?: number): MoodEntry[];
export declare function getMoodsInRange(from: string, to: string): MoodEntry[];
export declare function getStats(): {
    total: number;
    avg_score: number;
    top_mood: string;
    streak_days: number;
};

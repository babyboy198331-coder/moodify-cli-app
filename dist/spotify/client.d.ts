import type { MoodTag, Track } from "../types.js";
export declare function getRecommendations(mood: MoodTag, limit?: number): Promise<Track[]>;

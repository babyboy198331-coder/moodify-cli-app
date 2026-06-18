export interface MoodEntry {
  id: number;
  mood_tag: string;
  score: number;
  note: string;
  created_at: string;
}

export type MoodTag =
  | "happy"
  | "sad"
  | "energetic"
  | "calm"
  | "anxious"
  | "angry"
  | "focused"
  | "melancholic";

export interface Track {
  name: string;
  artists: string;
  url: string;
}

import type { MoodTag } from "../types.js";

export const MOOD_TAGS_MAP: Record<MoodTag, string[]> = {
  happy:       ["happy", "feel good", "upbeat"],
  sad:         ["sad", "heartbreak", "crying"],
  energetic:   ["energetic", "workout", "pump up"],
  calm:        ["chill", "relaxing", "peaceful"],
  anxious:     ["anxious", "melancholic", "tense"],
  angry:       ["angry", "aggressive", "rage"],
  focused:     ["study", "concentration", "instrumental"],
  melancholic: ["melancholic", "nostalgic", "bittersweet"],
};

export const MOOD_TAGS = Object.keys(MOOD_TAGS_MAP) as MoodTag[];

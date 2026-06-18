import chalk from "chalk";
import { getStats, getRecentMoods } from "../db/moods.js";

export function showStats(): void {
  const stats = getStats();

  console.log(chalk.bold.cyan("\n  Moodify — Your Stats\n"));

  if (stats.total === 0) {
    console.log(
      chalk.yellow('  No entries yet. Run "moodify log" to get started.\n')
    );
    return;
  }

  const avgBar = scoreBar(Math.round(stats.avg_score));

  console.log(`  ${chalk.bold("Total entries:")}   ${stats.total}`);
  console.log(
    `  ${chalk.bold("Average score:")}   ${avgBar} ${stats.avg_score.toFixed(1)}/10`
  );
  console.log(
    `  ${chalk.bold("Top mood:")}        ${moodEmoji(stats.top_mood)} ${stats.top_mood}`
  );
  console.log(
    `  ${chalk.bold("Logging streak:")}  ${
      stats.streak_days > 0
        ? chalk.green(`${stats.streak_days} day${stats.streak_days !== 1 ? "s" : ""} 🔥`)
        : chalk.dim("0 days")
    }`
  );

  console.log(chalk.bold("\n  Mood breakdown:\n"));

  const recent = getRecentMoods(100);
  const counts: Record<string, number> = {};
  for (const e of recent) {
    counts[e.mood_tag] = (counts[e.mood_tag] ?? 0) + 1;
  }

  const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
  const max = sorted[0]?.[1] ?? 1;

  for (const [tag, count] of sorted) {
    const barLen = Math.round((count / max) * 20);
    const bar = chalk.cyan("█".repeat(barLen)) + chalk.dim("░".repeat(20 - barLen));
    console.log(
      `  ${moodEmoji(tag)} ${tag.padEnd(12)} ${bar} ${chalk.bold(String(count))}`
    );
  }

  console.log();
}

function scoreBar(score: number): string {
  const filled = Math.round(score / 2);
  const bar = "█".repeat(filled) + "░".repeat(5 - filled);
  const color =
    score >= 7 ? chalk.green : score >= 4 ? chalk.yellow : chalk.red;
  return color(bar);
}

function moodEmoji(mood: string): string {
  const map: Record<string, string> = {
    happy: "😄",
    sad: "😢",
    energetic: "⚡",
    calm: "😌",
    anxious: "😰",
    angry: "😡",
    focused: "🎯",
    melancholic: "🌧️",
  };
  return map[mood] ?? "🎵";
}

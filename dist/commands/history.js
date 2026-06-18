import chalk from "chalk";
import Table from "cli-table3";
import { getRecentMoods } from "../db/moods.js";
export function showHistory(limit) {
    const entries = getRecentMoods(limit);
    if (entries.length === 0) {
        console.log(chalk.yellow('\n  No mood entries yet. Run "moodify log" to get started.\n'));
        return;
    }
    console.log(chalk.bold.cyan(`\n  Moodify — Last ${entries.length} Entries\n`));
    const table = new Table({
        head: [
            chalk.bold("#"),
            chalk.bold("Date"),
            chalk.bold("Time"),
            chalk.bold("Mood"),
            chalk.bold("Score"),
            chalk.bold("Note"),
        ],
        colWidths: [6, 14, 10, 14, 8, 40],
        style: { head: [], border: ["dim"] },
        wordWrap: true,
    });
    for (const e of entries) {
        const dt = new Date(e.created_at);
        const score = scoreBar(e.score);
        table.push([
            chalk.dim(String(e.id)),
            dt.toLocaleDateString(),
            dt.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
            `${moodEmoji(e.mood_tag)} ${e.mood_tag}`,
            score,
            e.note || chalk.dim("—"),
        ]);
    }
    console.log(table.toString());
    console.log();
}
function scoreBar(score) {
    const filled = Math.round(score / 2);
    const bar = "█".repeat(filled) + "░".repeat(5 - filled);
    const color = score >= 7 ? chalk.green : score >= 4 ? chalk.yellow : chalk.red;
    return color(`${bar} ${score}`);
}
function moodEmoji(mood) {
    const map = {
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
//# sourceMappingURL=history.js.map
import inquirer from "inquirer";
import chalk from "chalk";
import { insertMood } from "../db/moods.js";
import { MOOD_TAGS } from "../spotify/moodMap.js";
export async function logMood() {
    console.log(chalk.bold.cyan("\n  Moodify — Log Your Mood\n"));
    const answers = await inquirer.prompt([
        {
            type: "select",
            name: "mood_tag",
            message: "What best describes your mood right now?",
            choices: MOOD_TAGS.map((t) => ({
                name: `${moodEmoji(t)}  ${t}`,
                value: t,
            })),
        },
        {
            type: "number",
            name: "score",
            message: "Rate your overall mood (1 = terrible, 10 = amazing):",
            validate: (v) => v >= 1 && v <= 10 ? true : "Enter a number between 1 and 10",
        },
        {
            type: "input",
            name: "note",
            message: "Add a note (optional):",
            default: "",
        },
    ]);
    const entry = insertMood(answers.mood_tag, answers.score, answers.note);
    console.log(chalk.green(`\n  Mood logged! #${entry.id} — ${moodEmoji(entry.mood_tag)} ${entry.mood_tag} (${entry.score}/10)`));
    console.log(chalk.dim(`  Saved at ${new Date(entry.created_at).toLocaleString()}\n`));
    console.log(chalk.yellow('  Tip: run "moodify recommend" to get a playlist for your mood.\n'));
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
//# sourceMappingURL=log.js.map
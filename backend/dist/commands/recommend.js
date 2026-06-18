import inquirer from "inquirer";
import chalk from "chalk";
import { getRecommendations } from "../spotify/client.js";
import { getRecentMoods } from "../db/moods.js";
import { MOOD_TAGS } from "../spotify/moodMap.js";
export async function recommend(moodArg) {
    console.log(chalk.bold.cyan("\n  Moodify — Track Recommendations\n"));
    let mood;
    if (moodArg && MOOD_TAGS.includes(moodArg)) {
        mood = moodArg;
    }
    else {
        const recent = getRecentMoods(1);
        const defaultMood = recent.length > 0 ? recent[0].mood_tag : undefined;
        const answer = await inquirer.prompt([
            {
                type: "select",
                name: "mood",
                message: "Which mood should we recommend for?",
                choices: MOOD_TAGS.map((t) => ({
                    name: `${moodEmoji(t)}  ${t}${t === defaultMood ? chalk.dim(" (your last logged mood)") : ""}`,
                    value: t,
                })),
                default: defaultMood,
            },
        ]);
        mood = answer.mood;
    }
    console.log(chalk.dim(`\n  Fetching ${mood} tracks from Last.fm...\n`));
    try {
        const tracks = await getRecommendations(mood, 10);
        console.log(chalk.bold(`  ${moodEmoji(mood)} Top tracks for "${mood}" mood:\n`));
        tracks.forEach((t, i) => {
            const num = chalk.dim(`${String(i + 1).padStart(2, " ")}. `);
            console.log(`  ${num}${chalk.bold(t.name)}`);
            console.log(`      ${chalk.dim(t.artists)}`);
            console.log(`      ${chalk.cyan(t.url)}`);
            console.log();
        });
    }
    catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        console.error(chalk.red("\n  Error: " + message + "\n"));
        process.exit(1);
    }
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
//# sourceMappingURL=recommend.js.map
#!/usr/bin/env node
import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });
dotenv.config();
import { Command } from "commander";
import { logMood } from "./commands/log.js";
import { showHistory } from "./commands/history.js";
import { recommend } from "./commands/recommend.js";
import { showStats } from "./commands/stats.js";
const program = new Command();
program
    .name("moodify")
    .description("Track your mood and get music recommendations")
    .version("1.0.0");
program
    .command("log")
    .description("Log your current mood")
    .action(async () => {
    await logMood();
});
program
    .command("history")
    .description("View your recent mood entries")
    .option("-n, --limit <number>", "Number of entries to show", "20")
    .action((opts) => {
    showHistory(parseInt(opts.limit, 10));
});
program
    .command("recommend [mood]")
    .description("Get Last.fm track recommendations for a mood")
    .action(async (mood) => {
    await recommend(mood);
});
program
    .command("stats")
    .description("View your mood statistics and trends")
    .action(() => {
    showStats();
});
program.parse(process.argv);
if (process.argv.length < 3) {
    program.help();
}
//# sourceMappingURL=cli.js.map
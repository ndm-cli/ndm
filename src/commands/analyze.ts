import { Command } from "commander";
import ora from "ora";
import chalk from "chalk";
import readline from "readline";

export const analyzeCommand = new Command()
  .name("analyze")
  .description("Analyse a Node package in a controlled environment")
  .argument("[package]", "The package to analyse")
  .action(async (pkg) => {
    // If no package was provided → ask interactively
    if (!pkg) {
      console.log(
        chalk.yellow(
          "You can also run this command directly as: ndm analyze <package>\n"
        )
      );

      pkg = await askForPackageName();
    }

    const spinner = ora(`Preparing analysis for ${chalk.cyan(pkg)}...`).start();

    // Simulate work
    await new Promise((resolve) => setTimeout(resolve, 1500));

    spinner.succeed(chalk.green("Analysis request accepted"));

    console.log(
      chalk.bold(
        `\nI will analyse the package: ${chalk.cyan(pkg)} for you.\n`
      )
    );
  });

// Helper: interactive input
function askForPackageName(): Promise<string> {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  return new Promise((resolve) => {
    rl.question(chalk.blue("Which package should I analyse? "), (answer) => {
      rl.close();
      resolve(answer.trim());
    });
  });
}

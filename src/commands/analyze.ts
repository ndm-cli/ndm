import { Command } from "commander";
import ora from "ora";
import chalk from "chalk";
import readline from "readline";
import inquirer from "inquirer";
import { spawn } from "child_process";
import path from "path";

export const analyzeCommand = new Command()
  .name("analyze")
  .description("Analyze a Node package in a controlled environment")
  .argument("[package]", "The package to analyse")
  .action(async (pkg) => {
    // -------------------------s
    // 1) PACKAGE INPUT
    // -------------------------
    if (!pkg) {
      console.log(
        chalk.yellow(
          "You can also run this command directly as: ndm analyze <package>\n",
        ),
      );

      pkg = await askForPackageName();
    }

    // -------------------------
    // 3) Spinner
    // -------------------------
    const spinner = ora(`Preparing analysis for ${chalk.cyan(pkg)}...`).start();
    await new Promise((resolve) => setTimeout(resolve, 500)); // TODO: Add a function that checks if the package is real or not
    spinner.succeed(chalk.green("Analysis request accepted"));

    spinner.text = "Analysing package via Python ...";
    spinner.color = "yellow";
    spinner.start();

    // -------------------------
    // 4) Python Bridge
    // -------------------------
    try {
      await runPythonStdin(pkg);
    } catch (error) {
      spinner.fail("Analysis via Python failed!");
      console.error(chalk.redBright(error));
      process.exit(1);
    }
    spinner.succeed(chalk.green("Analysis via Python finished"));
  });

// ------------------------------
// Python: stdin method
// ------------------------------
async function runPythonStdin(pkg: string) {
  const scriptPath = path.join(__dirname, "../../python/stdin_tool.py");

  const python = spawn("python", [scriptPath]);

  python.stdin.write(pkg);
  python.stdin.end();

  python.stdout.on("data", (data) => {
    console.log(chalk.green(`Python says: ${data.toString().trim()}`));
  });

  python.stderr.on("data", (data) => {
    console.log(chalk.red(`Python error: ${data.toString().trim()}`));
  });

  python.on("close", (code) => {
    console.log(chalk.gray(`Python process exited with code ${code}`));
  });
}

// ------------------------------
// Interactive input
// ------------------------------
async function askForPackageName(): Promise<string> {
  const answer = await inquirer.prompt([
    {
      type: "input",
      name: "package",
      message: chalk.blue("Which package should I analyse?"),
      validate: (value) => {
        if (!value.trim()) return "Please enter a valid package name.";
        return true;
      },
    },
  ]);

  return answer.package.trim();
}

import { Command } from "commander";
import ora from "ora";
import chalk from "chalk";
import inquirer from "inquirer";
import { confirm } from "@inquirer/prompts";

import { spawn } from "child_process";
import path from "path";

//Functions:
import { analyzePackage } from "../utils/existsPackage";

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

    pkg = pkg.trim();

    // -------------------------
    // 3) Exist Package?
    // -------------------------

    const result = await analyzePackage(pkg);

    const spinner = ora(`Preparing analysis for ${chalk.cyan(pkg)}...`).start();
    if (!result) {
      spinner.fail(chalk.red("Package not found."));
      process.exit(1);
    }

    spinner.succeed(chalk.green("Analysis request accepted"));

    if (result.isVeryNew || result.isUpdatedNew) {
      console.log(
        chalk.yellowBright(
          "⚠ Proceed with caution! Please read the logs for more information!",
        ),
      );
    }
    const carryOn = await confirm({ message: "Should ndm proceed?" });

    if (!carryOn) {
      console.log(
        chalk.redBright(
          `${chalk.cyanBright("ndm")} stopped analysing package: '${chalk.yellowBright(pkg)}'`,
        ),
      );
      process.exit(1);
    }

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
  return new Promise<void>((resolve, reject) => {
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
      resolve();
      process.exit(code);
    });

    python.on("error", reject);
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
      prefix: chalk.cyan("prefix"),
      message: chalk.blueBright("Which package should be analysed?\n"),
      transformer: (value: string) => chalk.yellow(value),
      validate: async (value: string) => {
        const pkg = value.trim();
        if (!pkg) return chalk.red("Please enter a valid package name.");

        const res = await fetch(`https://registry.npmjs.org/${pkg}`);
        if (!res.ok) return chalk.red("Package not found on npm.");

        return true;
      },
    },
  ]);

  return answer.package.trim();
}

import { Command } from "commander";
import ora from "ora";
import chalk from "chalk";
import { confirm } from "@inquirer/prompts";

import { spawn } from "child_process";
import path from "path";

//Functions:
import { analyzePackage } from "../utils/existsPackage";
import { askForPackageName } from "../utils/askForPackageName";
import { askForPackageVersion } from "../utils/askForPackageVersion";

export const analyzeCommand = new Command()
  .name("analyze")
  .description("Analyze a Node package in a controlled environment")
  .argument("[package]", "The package to analyse")
  .argument("[version]", "The version to analyse")
  .action(async (pkg, version) => {

    // 1) PACKAGE INPUT
    if (!pkg) {
      console.log(
        chalk.yellow(
          "You can also run this command directly as: ndm analyze <package> <version>\n",
        ),
      );

      pkg = await askForPackageName("Which package should be analysed?");
    }

    pkg = pkg.trim();

    // 2) VERSION INPUT
    let selectedVersion = version?.trim();

    if (!selectedVersion) {
      selectedVersion = await askForPackageVersion(pkg);
    }

    pkg = pkg.trim();

    // 2) Exist Package?
    const result = await analyzePackage(pkg, selectedVersion);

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

    // 3) Python Bridge
    try {
      await runPythonStdin(pkg);
    } catch (error) {
      spinner.fail("Analysis via Python failed!");
      console.error(chalk.redBright(error));
      process.exit(1);
    }
    spinner.succeed(chalk.green("Analysis via Python finished"));
    process.exit(0);
  });

// Python: stdin method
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
    });

    python.on("error", reject);
  });
}

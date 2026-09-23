import { Command } from "commander";
import ora from "ora";
import chalk from "chalk";
import { confirm } from "@inquirer/prompts";

//Functions:
import { analyzePackage } from "../utils/existsPackage";
import { askForPackageName } from "../utils/askForPackageName";
import { askForPackageVersion } from "../utils/askForPackageVersion";

import { ndmConfig } from "../utils/config";

export const analyzeCommand = new Command()
  .name("analyze")
  .description("Analyze a Node package in a controlled environment")
  .argument("[package]", "The package to analyse")
  .argument("[version]", "The version to analyse")
  .action(async (pkg, version) => {
    // 1) PACKAGE INPUT
    if (!pkg) {
      console.log(
        chalk.yellow("You can also run this command directly as: ndm analyze <package> <version>\n")
      );

      pkg = await askForPackageName("Which package should be analysed?");
    }

    // check if package exist:
    try {
      const answ = await fetch(`https://registry.npmjs.org/${pkg}`);

      if (!answ.ok) {
        console.log(chalk.red(`Package '${pkg}' not found on npm.\n`));
        pkg = await askForPackageName("Which package should be analysed?");
      }
    } catch {
      console.log(chalk.redBright("An error has occurred"));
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
        chalk.yellowBright("⚠ Proceed with caution! Please read the logs for more information!")
      );
    }
    const carryOn = await confirm({ message: "Should ndm proceed?" });

    if (!carryOn) {
      console.log(
        chalk.redBright(
          `${chalk.cyanBright("ndm")} stopped analysing package: '${chalk.yellowBright(pkg)}'`
        )
      );
      process.exit(1);
    }

    spinner.text = "Analysing package via the Server ...";
    spinner.color = "yellow";
    spinner.start();

    try {
      await getAnalysisViaServer(pkg, selectedVersion);
    } catch {
      console.log(chalk.redBright("An error has occurred"));
      process.exit(1);
    }
    spinner.succeed(chalk.green("Analysis via Server finished"));
    process.exit(0);
  });

interface AnalysisResult {
  package: string;
  version: string;
  cached: boolean;
  analysis: {
    status: "success" | "error";
    output: string;
  };
  created_at: string;
  duration_ms: number;
}

// Test function:
async function getAnalysisViaServer(pkg: string, version: string) {
  const server = ndmConfig.get("server");

  console.log(
    chalk.greenBright(
      `NDM will request analysis from: ${chalk.cyan(server)}\n` +
        `Package: ${chalk.cyan(pkg)}\n` +
        `Version: ${chalk.cyan(version)}`
    )
  );

  try {
    const res = await fetch(`${server}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        package: pkg,
        version: version,
      }),
    });

    if (!res.ok) {
      throw new Error(`${res.status} ${res.statusText}`);
    }

    const rawResponse = await res.clone().text();
    const data: AnalysisResult = await res.json();

    console.log(chalk.whiteBright("\nServer response:\n"));
    try {
      const gray: string = "#424141";
      console.log(chalk.bgHex(gray)("Package:"), chalk.yellowBright(data.package));
      console.log(chalk.bgHex(gray)("Version:"), chalk.yellowBright(data.version));
      console.log(chalk.bgHex(gray)("Status:"), chalk.greenBright(data.analysis.status));
      console.log(chalk.bgHex(gray)("Output:"), chalk.white(data.analysis.output));

      console.log(chalk.gray("\nRaw server response:"));
      console.log(chalk.gray(rawResponse));
    } catch (error) {
      console.error(
        chalk.red(`Request failed: ${error instanceof Error ? error.message : String(error)}`)
      );

      process.exit(1);
    }
  } catch (error) {
    console.error(
      chalk.red(`Request failed: ${error instanceof Error ? error.message : String(error)}`)
    );

    process.exit(1);
  }
}

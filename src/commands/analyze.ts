import { Command } from "commander";
import ora from "ora";
import chalk from "chalk";
import { confirm } from "@inquirer/prompts";

//Functions:
import { analyzePackage } from "../utils/existsPackage";
import { askForPackageName } from "../utils/askForPackageName";
import { askForPackageVersion } from "../utils/askForPackageVersion";

// Request functions:
import { getAnalysisViaServer } from "../utils/server/getAnalysisViaServer";
import { getHealth } from "../utils/server/getHealth";

export const analyzeCommand = new Command()
  .name("analyze")
  .description("Analyze a Node package in a controlled environment")
  .argument("[package]", "The package to analyse")
  .argument("[version]", "The version to analyse")
  .option("--health", "get the health of the server")
  .option("-n, --newest-version", "directly use the newest version of the package")
  .option(
    "-d, --direct-execution",
    "the CLI doesn't ask again if you want to run the analyze. You still need to enter a version or use the newest-version flag."
  )
  .action(async (pkg, version, options) => {
    // Health option:
    if (options.health) {
      await getHealth();
      process.exit(0);
    }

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

    if (options.newestVersion) {
      selectedVersion = await getNewestVersion(pkg);
    } else if (!selectedVersion) {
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

    //skip carryon question, if direct Execution flag is true
    if (!options.directExecution) {
      const carryOn = await confirm({ message: "Should ndm proceed?" });

      if (!carryOn) {
        console.log(
          chalk.redBright(
            `${chalk.cyanBright("ndm")} stopped analysing package: '${chalk.yellowBright(pkg)}'`
          )
        );
        process.exit(1);
      }
    }

    const timeStart = Date.now();

    spinner.text = "Analysing package via the Server ...";
    spinner.color = "yellow";
    spinner.start();

    try {
      await getAnalysisViaServer(pkg, selectedVersion);
    } catch {
      console.log(chalk.redBright("An error has occurred"));
      process.exit(1);
    }

    const timeEnd = Date.now();

    const timeTotal = timeEnd - timeStart;

    const formattedTime = timeTotal < 1000 ? `${timeTotal}ms` : `${(timeTotal / 1000).toFixed(2)}s`;

    spinner.succeed(
      `${chalk.rgb(72, 170, 2)("Analysis via Server finished")} in ${chalk.cyan.bold(formattedTime)}`
    );
    process.exit(0);
  });

// for the --newest-version flag
async function getNewestVersion(pkg: string) {
  const res = await fetch(`https://registry.npmjs.org/${pkg}`);
  const data = await res.json();
  return data["dist-tags"].latest;
}

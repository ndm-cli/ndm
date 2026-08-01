import { Command } from "commander";
import chalk from "chalk";
import ora from "ora";
import { askForPackageName } from "../utils/askForPackageName";
import { analyzePackage } from "../utils/existsPackage";

export const checkCommand = new Command()
  .name("check")
  .description("The package is checked for any suspicious data.")
  .argument("[package]", "The package to check")
  .action(async (pkg) => {

    // 1) PACKAGE INPUT
    if (!pkg) {
      console.log(
        chalk.yellow(
          "You can also run this command directly as: ndm check <package>\n",
        ),
      );

      pkg = await askForPackageName("Which package should be checked?");
    }

    pkg = pkg.trim();

    // 2) EXIST PACKGE?

    const result = await analyzePackage(pkg);

    const spinner = ora(`Preparing check for ${chalk.cyan(pkg)}...`).start();
    if (!result) {
      spinner.fail(chalk.red("Package not found."));
      process.exit(1);
    }

    spinner.succeed(chalk.green("Check request accepted"));

    console.log(chalk.rgb(132, 64, 234)(`The package: ${pkg} will be checked!`));
  });

import { Command } from "commander";
import chalk from "chalk";
import { askForPackageName } from "../utils/askForPackageName";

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

    console.log(
        chalk.bgCyanBright(`The package: '${pkg}' will be ckecked`)
    )

  });

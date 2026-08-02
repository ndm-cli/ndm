import { Command } from "commander";
import chalk from "chalk";
import figlet from "figlet";
import { printBanner } from "../utils/banner";

export const infoCommand = new Command()
  .name("info")
  .description("Shows information about NDM")
  .action(() => {
    printBanner();

    console.log(chalk.green("NDM – Node Dependency Monitor"));
    console.log(
      chalk.white(
        "A CLI tool for analysing Node packages in a controlled environment.",
      ),
    );
    console.log(
      chalk.white(
        "Use NDM to understand how a Node package actually behaves at runtime. \n",
      ),
    );
    
    console.log("\n" + chalk.cyan(figlet.textSync("THE MOST IMPROTAND COMMANDS OF NDM", {
            horizontalLayout: "default",
          })) + "\n");

    console.log("\n" + chalk.bold.rgb(183, 85, 253)("=== NDM CHECK COMMAND ===") + "\n");

    console.log(
      chalk.white(
        `NDM also introduces the ${chalk.rgb(183, 85, 253)("ndm check")} command, a dedicated security and quality audit for any npm package.\n`,
      ),
    );

    console.log(
      chalk.white(
        `${chalk.rgb(183, 85, 253)("ndm check")} performs an in‑depth static analysis including:`,
      ),
    );

    console.log(
      chalk.white(
          `  • Repository age and update frequency\n` +
          `  • Maintainer stability and ownership changes\n` +
          `  • Security insights powered by Snyk\n` +
          `  • Popularity and ecosystem relevance\n` +
          `  • Dependency graph risk evaluation\n` +
          `  • Install‑script and lifecycle‑script inspection\n` +
          `  • Typosquatting detection with popularity‑aware heuristics\n` +
          `  • Package size and distribution metadata checks\n`,
      ),
    );

    console.log(
      chalk.white(
        `Use ${chalk.rgb(183, 85, 253)("ndm check <package> <version>")} to quickly understand how trustworthy, stable and safe a dependency is before installing it.\n`,
      ),
    );
  });

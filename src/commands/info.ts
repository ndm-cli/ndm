import { Command } from "commander";
import chalk from "chalk";
import { printBanner } from "../utils/banner";

export const infoCommand = new Command()
  .name("info")
  .description("Shows information about NDM")
  .action(() => {
    printBanner();

    console.log(chalk.green("NDM – Node Dependency Monitor"));
    console.log(chalk.white("A CLI tool for analysing Node packages in a controlled environment."));
    console.log(
      chalk.white("Use NDM to understand how a Node package actually behaves at runtime. \n")
    );

    console.log("\n" + chalk.cyan("THE MOST IMPROTAND COMMANDS OF NDM"));

    console.log("\n" + chalk.bold.rgb(72, 170, 2)("=== NDM ANALYZE ===") + "\n");

    console.log(
      chalk.white(
        `${chalk.rgb(72, 170, 2)("ndm analyze")} executes the selected package inside a fully isolated sandbox environment on a server and observes its real behaviour at runtime.\n`
      )
    );

    console.log(
      chalk.redBright(
        "No packages are executed on your machine. The sandbox runs on the server that you configured in the configuration file. \n"
      )
    );

    console.log(
      chalk.white(
        `${chalk.rgb(72, 170, 2)("ndm analyze")} supports both:\n` +
          `  • ${chalk.bold("ndm analyze <package>")} – analyze the latest version\n` +
          `  • ${chalk.bold("ndm analyze <package> <version>")} – analyze a specific version\n`
      )
    );

    console.log(
      chalk.white(
        `During analysis, NDM monitors the package’s behaviour including:\n` +
          `  • File system access patterns\n` +
          `  • Network requests and remote endpoints\n` +
          `  • Install‑script and lifecycle‑script behaviour\n` +
          `  • Suspicious or unexpected runtime actions\n` +
          `  • Dependency loading behaviour\n` +
          `  • Timing anomalies and sandbox‑evasion attempts\n`
      )
    );

    console.log(
      chalk.white(
        `In future versions, ${chalk.rgb(72, 170, 2)("ndm analyze")} will run packages inside a ${chalk.bold("Open Sandbox")} on an NDM server.\n`
      )
    );

    console.log(
      chalk.white(
        `This next‑generation sandbox will provide:\n` +
          `  • Deterministic and reproducible execution\n` +
          `  • Deep behavioural logging\n` +
          `  • Runtime exploration of the package\n` +
          `  • Strong isolation against malicious packages\n` +
          `  • Community‑hosted and homelab‑friendly server deployments\n`
      )
    );

    console.log(
      chalk.white(
        `Use ${chalk.rgb(72, 170, 2)("ndm analyze <package> <version>")} when you want to know what a package ${chalk.bold("actually does")} — not just what it claims to do.\n`
      )
    );

    console.log("\n" + chalk.bold.rgb(183, 85, 253)("=== NDM CHECK ===") + "\n");

    console.log(
      chalk.white(
        `NDM also introduces the ${chalk.rgb(183, 85, 253)("ndm check")} command, a dedicated security and quality audit for any npm package and version.\n`
      )
    );

    console.log(
      chalk.redBright(
        "No packages are downloaded to your machine. Only the metadata and other static information about the package are analyzed. \n"
      )
    );

    console.log(
      chalk.white(
        `${chalk.rgb(183, 85, 253)("ndm check")} performs an in‑depth static analysis including:`
      )
    );

    console.log(
      chalk.white(
        `  • Repository age and update frequency\n` +
          `  • Maintainer stability and ownership changes\n` +
          `  • Security insights powered by Snyk and other Security insight from npmjs.org and OSV\n` +
          `  • Popularity and ecosystem relevance\n` +
          `  • Dependency graph risk evaluation\n` +
          `  • Install‑script and lifecycle‑script inspection\n` +
          `  • Typosquatting detection with popularity‑aware heuristics\n` +
          `  • Package size and distribution metadata checks\n`
      )
    );

    console.log(
      chalk.white(
        `Use ${chalk.rgb(183, 85, 253)("ndm check <package> <version>")} to quickly understand how trustworthy, stable and safe a dependency is before installing it.\n`
      )
    );
  });

import chalk from "chalk";
import { printBanner } from "../utils/banner";

export function Info(program: any) {
  program
    .command("info")
    .description("Shows Information about NDM")
    .action(() => {
      printBanner();
      console.log(chalk.green("NDM – Node Dependency Monitor"));
      console.log(chalk.white("A CLI-Tool for analysing node-packages."));
      console.log(chalk.white("Use NDM to understand how a Node package actually works."));
    });
}

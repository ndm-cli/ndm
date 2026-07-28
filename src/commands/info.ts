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
    console.log(chalk.white("Use NDM to understand how a Node package actually behaves at runtime."));
  });

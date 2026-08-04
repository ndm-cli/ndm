import { Command } from "commander";
import chalk from "chalk";
import { ndmConfig } from "../utils/config";

export const configGetCommand = new Command()
  .name("config")
  .description("Shows the current NDM configuration")
  .action(() => {
    console.log(chalk.green("Current NDM Configuration:\n"));
    console.log(chalk.cyan(`Server: ${ndmConfig.get("server")}`));
  });

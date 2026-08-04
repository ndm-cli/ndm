import { Command } from "commander";
import chalk from "chalk";
import { ndmConfig } from "../utils/config";

export const configResetCommand = new Command()
  .name("config-reset")
  .description("Resets NDM configuration to defaults")
  .action(() => {
    ndmConfig.clear();
    console.log(chalk.yellow("NDM configuration reset to defaults."));
  });

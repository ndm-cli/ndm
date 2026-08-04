import { Command } from "commander";
import chalk from "chalk";
import { ndmConfig } from "../utils/config";

export const configSetCommand = new Command()
  .name("config-set")
  .description("Updates an NDM configuration value")
  .argument("<key>", "Config key")
  .argument("<value>", "New value")
  .action((key, value) => {
    ndmConfig.set(key, value);
    console.log(chalk.green(`Updated config: ${key} = ${value}`));
  });

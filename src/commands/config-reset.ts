import { Command } from "commander";
import chalk from "chalk";
import { ndmConfig } from "../utils/config";

//config reset for all configs or just one
export const configResetCommand = new Command()
  .name("config-reset")
  .description("Resets NDM configuration")
  .argument("[key]", "Config key to reset")
  .option("--all", "Reset all configuration keys")
  .action((key, options) => {
    if (options.all) {
      ndmConfig.clear();
      console.log(chalk.yellow("All NDM configuration reset to defaults."));
      return;
    }

    if (!key) {
      console.log(chalk.red("Please specify a key or use --all."));
      return;
    }

    ndmConfig.delete(key);
    console.log(chalk.yellow(`Config '${key}' reset to default.`));
  });

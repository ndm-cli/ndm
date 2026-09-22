import { Command } from "commander";
import chalk from "chalk";
import { ndmConfig } from "../utils/config";
import { isValidUrl } from "../utils/config";

//fast way to set just one config
export const configSetCommand = new Command()
  .name("config-set")
  .description("Updates an NDM configuration value")
  .argument("<key>", "Config key")
  .argument("<value>", "New value")
  .action((key, value) => {
    if (key === "server" && !isValidUrl(value)) {
      console.log(chalk.red("Invalid URL. Example: http://192.168.1.50:3000"));
      return;
    }
    const store = ndmConfig.all;
    const keys = Object.keys(store);
    if (!keys.includes(key)) {
      console.log(chalk.red("Invalid Key. This key doesn't exist."));
      return;
    }

    ndmConfig.set(key, value);
    console.log(chalk.green(`Updated config: ${key} = ${value}`));
  });

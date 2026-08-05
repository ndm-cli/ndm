import { Command } from "commander";
import chalk from "chalk";
import { ndmConfig, isValidUrl } from "../utils/config";
import { select, input } from "@inquirer/prompts";

//an interactive config command
export const configCommand = new Command()
  .name("config")
  .description("Interactively view and modify NDM configuration")
  .action(async () => {
    console.log(chalk.green("\nCurrent NDM Configuration:\n"));

    const store = ndmConfig.all;

    Object.keys(store).forEach((key) => {
      console.log(chalk.cyan(`${key}: ${store[key]}`));
    });

    console.log("\n");

    const action = await select({
      message: chalk.blueBright("What would you like to do?"),
      choices: [
        { name: "Edit configuration", value: "edit" },
        { name: "Reset configuration", value: "reset" },
        { name: "Exit", value: "exit" },
      ],
    });

    if (action === "exit") {
      console.log(chalk.yellow("Exiting NDM config."));
      return;
    }

    if (action === "edit") {
      const keys = Object.keys(store);

      const keyToEdit = await select({
        message: chalk.blueBright("Which config do you want to edit?"),
        choices: keys.map((k) => ({ name: k, value: k })),
      });

      const newValue = await input({
        message: chalk.blueBright(`Enter new value for '${keyToEdit}':`),
      });

      if (keyToEdit === "server"  && !isValidUrl(newValue)) {
        console.log(chalk.red("Invalid URL. Example: http://192.168.1.50:3000"));
        process.exit(1);
      }
      ndmConfig.set(keyToEdit, newValue);

      console.log(
        chalk.green(`Updated config '${keyToEdit}' to '${newValue}'.`),
      );
      return;
    }

    if (action === "reset") {
      const resetAction = await select({
        message: chalk.blueBright("Reset which configuration?"),
        choices: [
          { name: "Reset a single key", value: "single" },
          { name: "Reset ALL configs", value: "all" },
          { name: "Cancel", value: "cancel" },
        ],
      });

      if (resetAction === "cancel") {
        console.log(chalk.yellow("Reset cancelled."));
        return;
      }

      if (resetAction === "all") {
        ndmConfig.clear();
        console.log(chalk.redBright("All NDM configs reset to defaults."));
        return;
      }

      const keys = Object.keys(store);

      const keyToReset = await select({
        message: chalk.blueBright("Which key should be reset?"),
        choices: keys.map((k) => ({ name: k, value: k })),
      });

      ndmConfig.delete(keyToReset);

      console.log(chalk.redBright(`Config '${keyToReset}' reset to default.`));
    }
  });

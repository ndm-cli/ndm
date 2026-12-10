#!/usr/bin/env node
import { Command } from "commander";
import { infoCommand } from "./commands/info";
import { analyzeCommand } from "./commands/analyze";
import { checkCommand } from "./commands/check";
import { wrongCommandAction } from "./commands/wrongCommand";
import { configCommand } from "./commands/config-get";
import { configResetCommand } from "./commands/config-reset";
import { configSetCommand } from "./commands/config-set";
import { serverStatusCommand } from "./commands/server";
import chalk from "chalk";

async function main() {
  const program = new Command();

  //TEST for the formater action:

  program
    .name("ndm")
    .description("NDM CLI Tool – Node Dependency Monitor -understand how packages work.")
    .version("0.1.0");

  //Register of Commands:
  program.addCommand(infoCommand);
  program.addCommand(analyzeCommand);
  program.addCommand(checkCommand);
  program.addCommand(serverStatusCommand);
  program.addCommand(configCommand).addCommand(configSetCommand).addCommand(configResetCommand);

  //catch if user types a wrong command
  const enteredArgs = process.argv.slice(2);
  const availableCommands = program.commands.map((cmd) => cmd.name());

  const first = enteredArgs[0];

  // ignore help/version flags
  const builtinFlags = ["help", "--help", "-h", "--version", "-V"];

  if (first && builtinFlags.includes(first)) {
    await program.parseAsync(process.argv);
    return;
  }
  if (process.env.NDM_INTERNAL_CALL === "1") {
    await program.parseAsync(process.argv);
    return;
  }

  // unknown command?
  if (first && !availableCommands.includes(first)) {
    await wrongCommandAction(first, enteredArgs.slice(1), program);
    return;
  }

  await program.parseAsync(process.argv);
}

main().catch((error) => {
  if (error.name === "ExitPromptError") {
    console.log(chalk.redBright("\nExecution canceled"));
    process.exit(0);
  }

  console.error(error);
  process.exit(1);
});

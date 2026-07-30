import { Command } from "commander";
import inquirer from "inquirer";
import { confirm } from "@inquirer/prompts";
import chalk from "chalk";
import ora from "ora";
import { spawn } from "child_process";
import { text } from "stream/consumers";

function getLevenshteinDistance(a: string, b: string): number {
  const matrix = Array.from({ length: a.length + 1 }, (_, i) =>
    Array.from({ length: b.length + 1 }, (_, j) =>
      i === 0 ? j : j === 0 ? i : 0,
    ),
  );
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      if (a[i - 1] === b[j - 1]) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j] + 1,
          matrix[i][j - 1] + 1,
          matrix[i - 1][j - 1] + 1,
        );
      }
    }
  }
  return matrix[a.length][b.length];
}

export async function wrongCommandAction(
  unknownCommand: string,
  extraArgs: string[],
  mainProgram: Command,
) {
  const availableCommands = mainProgram.commands;

  let bestMatch: Command | null = null;
  let minDistance = 3; //How similar a command needs to look
  //gets the command that looks the most similar
  for (const cmd of availableCommands) {
    const distance = getLevenshteinDistance(unknownCommand, cmd.name());
    if (distance < minDistance) {
      minDistance = distance;
      bestMatch = cmd;
    }
  }

  console.error(
    chalk.red(
      `\n✕ Error: The command "${chalk.yellow(unknownCommand)}" is not a valid command.`,
    ),
  );

  if (bestMatch) {
    console.log(
      chalk.cyan(`? Did you mean "${bestMatch.name()}"? Let's fix that:\n`),
    );
    //when there is a similar command the CLI asks the user what he wants to do
    try {
      const answers = await inquirer.prompt<{
        choice: "run" | "help" | "exit";
      }>([
        {
          type: "select",
          name: "choice",
          message: "Select an action:",
          choices: [
            {
              name: `Run: ndm ${bestMatch.name()}`, //run the command that looks similar
              value: "run",
            },
            {
              name: "Show help (ndm help)", //run the help command
              value: "help",
            },
            {
              name: "Exit", //or just exit the menue
              value: "exit",
            },
          ],
        },
      ]);

      if (answers.choice === "run") {
        //runs the similar command
        console.log("");
        const spinner = ora(
          chalk.blue(`Initializing "${bestMatch.name()}"...`),
        ).start();

        const fullArgs = [bestMatch.name(), ...extraArgs].toString();

        const child = spawn("ndm", [`${fullArgs}`], {
          stdio: "inherit",
          shell: true,
        });

        child.on("exit", (code) => process.exit(code ?? 0));

        spinner.succeed(chalk.green(`Running: ndm ${bestMatch.name()}\n`));
        return;
      }
      if (answers.choice === "help") {
        //runs the help command
        const child = spawn("ndm", ["help"], {
          stdio: "inherit",
          shell: true,
        });

        child.on("exit", (code) => process.exit(code ?? 0));
        return;
      }

      //when Exit was chosen the program gives the user a advice
      console.log(`For help run: ${chalk.bold("ndm help")}\n`);
    } catch (error) {
      process.exit(1);
    }
  } else {
    console.log(`For help run: ${chalk.bold("ndm help")}\n`);

    try {
      const runHelp = await confirm({
        message: "Do you want to run 'ndm help'?",
      });

      if (runHelp) {
        const spinner = ora(chalk.blue(`Starting ndm help ...`)).start();

        try {
          const child = spawn("ndm", ["help"], {
            stdio: "inherit",
            shell: true,
          });
          
          child.on("exit", (code) => process.exit(code ?? 0));
        } catch (error) {
          spinner.fail(chalk.red(`ndm help failed\n`));
          process.exit(1);
        }
        spinner.succeed(chalk.green(`Running: ndm help\n`));
        return;
      }
    } catch (error) {
      process.exit(1);
    }
  }

  process.exit(1);
}

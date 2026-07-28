import { Command } from "commander";
import ora from "ora";
import chalk from "chalk";
import readline from "readline";
import inquirer from "inquirer";
import { spawn } from "child_process";
import path from "path";

export const analyzeCommand = new Command()
  .name("analyze")
  .description("Analyse a Node package in a controlled environment")
  .argument("[package]", "The package to analyse")
  .option("--method <type>", "python method: undefined | argv | stdin")
  .action(async (pkg, options) => {
    // -------------------------
    // 1) PACKAGE INPUT
    // -------------------------
    if (!pkg) {
      console.log(
        chalk.yellow(
          "You can also run this command directly as: ndm analyze <package>\n"
        )
      );

      pkg = await askForPackageName();
    }

    // -------------------------
    // 2) METHOD INPUT
    // -------------------------
    let method = options.method;

    if (!method) {
      const answer = await inquirer.prompt([
        {
          type: "select",
          name: "method",
          message: "Which Python method should be used?",
          choices: [
            { name: "argv (pass argument via command line)", value: "argv" },
            { name: "stdin (send data via stdin)", value: "stdin" },
          ],
        },
      ]);

      method = answer.method;
    }

    // -------------------------
    // 3) Spinner
    // -------------------------
    const spinner = ora(`Preparing analysis for ${chalk.cyan(pkg)}...`).start();
    await new Promise((resolve) => setTimeout(resolve, 500));
    spinner.succeed(chalk.green("Analysis request accepted"));

    spinner.text = "Analysing package via Python ...";
    spinner.color = "yellow";
    spinner.start();

    console.log(chalk.blue(`\nUsing Python method: ${method}\n`));

    // -------------------------
    // 4) Python Bridge
    // -------------------------
    if (method === "argv") {
      await runPythonArgv(pkg);
    } else {
      await runPythonStdin(pkg);
    }

    spinner.succeed(chalk.green("Analysis via Python finished"));
  });

// ------------------------------
// Python: argv method
// ------------------------------
async function runPythonArgv(pkg: string) {
  const scriptPath = path.join(__dirname, "../../python/argv_tool.py");

  const python = spawn("python", [scriptPath, pkg]);

  python.stdout.on("data", (data) => {
    console.log(chalk.green(`Python says: ${data.toString().trim()}`));
  });

  python.stderr.on("data", (data) => {
    console.log(chalk.red(`Python error: ${data.toString().trim()}`));
  });

  python.on("close", (code) => {
    console.log(chalk.gray(`Python process exited with code ${code}`));
  });
}

// ------------------------------
// Python: stdin method
// ------------------------------
async function runPythonStdin(pkg: string) {
  const scriptPath = path.join(__dirname, "../../python/stdin_tool.py");

  const python = spawn("python", [scriptPath]);

  python.stdin.write(pkg);
  python.stdin.end();

  python.stdout.on("data", (data) => {
    console.log(chalk.green(`Python says: ${data.toString().trim()}`));
  });

  python.stderr.on("data", (data) => {
    console.log(chalk.red(`Python error: ${data.toString().trim()}`));
  });

  python.on("close", (code) => {
    console.log(chalk.gray(`Python process exited with code ${code}`));
  });
}

// ------------------------------
// Interactive input
// ------------------------------
async function askForPackageName(): Promise<string> {
  const answer = await inquirer.prompt([
    {
      type: "input",
      name: "package",
      message: chalk.blue("Which package should I analyse?"),
      validate: (value) => {
        if (!value.trim()) return "Please enter a valid package name.";
        return true;
      },
    },
  ]);

  return answer.package.trim();
}
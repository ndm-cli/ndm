import chalk from "chalk";
import inquirer from "inquirer";
// ------------------------------
// Interactive input
// ------------------------------

export async function askForPackageName(): Promise<string> {
  const answer = await inquirer.prompt([
    {
      type: "input",
      name: "package",
      prefix: chalk.cyan("prefix"),
      message: chalk.blueBright("Which package should be analysed?\n"),
      transformer: (value: string) => chalk.yellow(value),
      validate: async (value: string) => {
        const pkg = value.trim();
        if (!pkg) return chalk.red("Please enter a valid package name.");

        const res = await fetch(`https://registry.npmjs.org/${pkg}`);
        if (!res.ok) return chalk.red("Package not found on npm.");

        return true;
      },
    },
  ]);

  return answer.package.trim();
}
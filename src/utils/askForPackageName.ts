import { input } from "@inquirer/prompts";
import chalk from "chalk";

export async function askForPackageName(question: string): Promise<string> {
  while (true) {
    const pkg = (
      await input({
        message: chalk.blueBright(`${question} \n`),
        transformer: (value) => chalk.yellow(value),
        validate: (value) => {
          if (!value.trim()) {
            return "Please enter a valid package name.";
          }
          return true;
        },
      })
    ).trim();

    const res = await fetch(`https://registry.npmjs.org/${pkg}`);

    if (res.ok) {
      return pkg;
    }

    console.log(chalk.red("Package not found on npm.\n"));
  }
}

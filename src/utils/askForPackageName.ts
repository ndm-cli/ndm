import { input } from "@inquirer/prompts";
import chalk from "chalk";

export async function askForPackageName(question: string): Promise<string> {
  const pkg = await input({
    message: chalk.blueBright(`${question}\n`),
    validate: async (value) => {
      const name = value.trim();
      if (!name) return chalk.red("Please enter a valid package name.");

      const res = await fetch(`https://registry.npmjs.org/${name}`);
      if (!res.ok) return chalk.red("Package not found on npm.");

      return true;
    },
  });

  return pkg.trim();
}

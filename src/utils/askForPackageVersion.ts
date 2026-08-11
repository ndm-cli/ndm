import { select, input } from "@inquirer/prompts";
import chalk from "chalk";

export async function askForPackageVersion(pkg: string): Promise<string> {
  const mode = await select({
    message: chalk.blueBright(
      `Use newest version or specify a version for ${pkg}?`,
    ),
    choices: [
      { name: "Newest version", value: "latest" },
      { name: "Specific version", value: "specific" },
    ],
  });

  if (mode === "latest") {
    const res = await fetch(`https://registry.npmjs.org/${pkg}`);
    const data = await res.json();
    return data["dist-tags"].latest;
  }

  const version = await input({
    message: chalk.blueBright("Enter the version:\n"),
    validate: async (value) => {
      const v = value.trim();
      if (!v) return chalk.red("Please enter a valid version.");

      const res = await fetch(`https://registry.npmjs.org/${pkg}`);
      const data = await res.json();

      if (!data.versions[v]) {
        return chalk.red(`Version ${v} does not exist.`);
      }

      return true;
    },
  });

  return version.trim();
}

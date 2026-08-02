import ora from "ora";
import chalk from "chalk";

export async function analyzePackage(rawPkg: string, rawVersion?: string) {
  const pkg = rawPkg.trim();
  const version = rawVersion?.trim();

  const spinner = ora(`Preparing analysis for ${chalk.cyan(pkg)}...`).start();

  try {
    const res = await fetch(`https://registry.npmjs.org/${pkg}`);

    if (!res.ok) {
      spinner.fail(chalk.red(`Package "${pkg}" not found on npm.`));
      return null;
    }

    const data = await res.json();

    // -----------------------------
    // VERSION SELECTION
    // -----------------------------
    const latestVersion = data["dist-tags"]?.latest;
    const selectedVersion = version || latestVersion;

    if (!data.versions[selectedVersion]) {
      spinner.fail(
        chalk.red(
          `Version "${selectedVersion}" does not exist for package "${pkg}".`
        )
      );
      return null;
    }

    const versionData = data.versions[selectedVersion];

    spinner.succeed(chalk.green("Analysis request accepted"));

    // -----------------------------
    // METADATA (version-specific)
    // -----------------------------
    const modified = data.time?.[selectedVersion]; // <-- THIS IS CORRECT
    const created = data.time?.created;

    const maintainers =
      versionData.maintainers?.map((m: any) => m.name).join(", ") ||
      data.maintainers?.map((m: any) => m.name).join(", ") ||
      "Unknown";

    const description =
      versionData.description || data.description || "No description";

    // -----------------------------
    // WARNINGS
    // -----------------------------
    let createdWarning = "";
    if (created) {
      const createdDate = new Date(created);
      const ageDays =
        (Date.now() - createdDate.getTime()) / (1000 * 60 * 60 * 24);

      if (ageDays < 7) {
        createdWarning = chalk.yellowBright(
          "⚠ This package is younger than 7 days!"
        );
      }
    }

    let updatedWarning = "";
    if (modified) {
      const modifiedDate = new Date(modified);
      const ageDays =
        (Date.now() - modifiedDate.getTime()) / (1000 * 60 * 60 * 24);

      if (ageDays < 2) {
        updatedWarning = chalk.yellowBright(
          "⚠ This version was updated less than 2 days ago!"
        );
      }
    }

    // -----------------------------
    // DISPLAY (version-specific)
    // -----------------------------
    console.log(`
${chalk.bold("Package:")} ${pkg}
${chalk.bold("Selected Version:")} ${selectedVersion}
${chalk.bold("Latest Version:")} ${latestVersion}
${chalk.bold("Maintainers:")} ${maintainers}
${chalk.bold("Last Updated:")} ${modified || "Unknown"} ${updatedWarning}
${chalk.bold("Created:")} ${created || "Unknown"} ${createdWarning}
${chalk.bold("Description:")} ${description}
    `);

    return {
      name: pkg,
      selectedVersion,
      latestVersion,
      maintainers,
      modified,
      created,
      description,
      isVeryNew: createdWarning !== "",
      isUpdatedNew: updatedWarning !== "",
    };
  } catch (err) {
    spinner.fail(chalk.red("Failed to fetch package info"));
    console.error(err);
    return null;
  }
}

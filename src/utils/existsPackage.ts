import ora from "ora";
import chalk from "chalk";

export async function analyzePackage(rawPkg: string) {
  const pkg = rawPkg.trim(); // clean user input

  const spinner = ora(`Preparing analysis for ${chalk.cyan(pkg)}...`).start();

  try {
    const res = await fetch(`https://registry.npmjs.org/${pkg}`);

    if (!res.ok) {
      spinner.fail(chalk.red(`Package "${pkg}" not found on npm.`));
      return null;
    }

    const data = await res.json();
    spinner.succeed(chalk.green("Analysis request accepted"));

    const latestVersion = data["dist-tags"]?.latest;
    const latestVersionData = data.versions?.[latestVersion];
    const modified = data.time?.modified;
    const created = data.time?.created;
    const maintainers = data.maintainers?.map((m: any) => m.name).join(", ");

    // Generate warning if package ist very young:
    let createdWarning = "";
    if (created) {
      const createdDate = new Date(created);
      const ageMs = Date.now() - createdDate.getTime();
      const ageDays = ageMs / (1000 * 60 * 60 * 24);

      if (ageDays < 7) {
        createdWarning = chalk.yellowBright("⚠ This package is younger than 7 days!");
      }
    }

    // Generate a warning if the package has been updated recently:
    let updatedWarning = "";
    if(modified){
        const modifiedDate = new Date(modified);
        const ageMs = Date.now() - modifiedDate.getTime();
        const ageDays = ageMs / (1000 * 60 * 60 * 24);

        if (ageDays < 2) {
        updatedWarning = chalk.yellowBright("⚠ This package was updated less than 2 days ago!");
      }
    }

    console.log(`
${chalk.bold("Package:")} ${pkg}
${chalk.bold("Latest Version:")} ${latestVersion}
${chalk.bold("Maintainers:")} ${maintainers || "Unknown"}
${chalk.bold("Last Updated:")} ${modified}  ${updatedWarning}
${chalk.bold("Created:")} ${created} ${createdWarning}
${chalk.bold("Description:")} ${data.description || "No description"}
    `);

    return {
      name: pkg,
      latestVersion,
      maintainers,
      modified,
      created,
      description: data.description,
      isVeryNew: createdWarning !== "",
      isUpdatedNew: updatedWarning !== "",
    };
  } catch (err) {
    spinner.fail(chalk.red("Failed to fetch package info"));
    console.error(err);
    return null;
  }
}

import chalk from "chalk";

export async function checkPopularity(pkg: string, version: string) {
  try {
    const res = await fetch(
      `https://api.npmjs.org/downloads/point/last-month/${pkg}/${version}`
    );

    if (!res.ok) {
      return {
        level: "unknown",
        message: chalk.gray("Could not fetch version-specific popularity data"),
        downloads: 0,
      };
    }

    const data = await res.json();
    const downloads = data.downloads || 0;

    let level = "ok";
    let message = chalk.green(
      `Downloads last month for ${pkg}@${version}: ${downloads.toLocaleString()}`
    );

    if (downloads > 1_000_000) {
      level = "excellent";
      message = chalk.cyanBright(
        `Highly used version (${downloads.toLocaleString()} downloads)`
      );
    } else if (downloads > 100_000) {
      level = "good";
      message = chalk.green(
        `Popular version (${downloads.toLocaleString()} downloads)`
      );
    } else if (downloads < 5_000) {
      level = "warning";
      message = chalk.yellow(
        `Low usage (${downloads.toLocaleString()} downloads)`
      );
    }

    return { level, message, downloads };
  } catch {
    return {
      level: "unknown",
      message: chalk.gray("Could not fetch version-specific popularity data"),
      downloads: 0,
    };
  }
}

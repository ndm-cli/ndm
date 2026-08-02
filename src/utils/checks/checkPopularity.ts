import chalk from "chalk";

export async function checkPopularity(pkg: string) {
  try {
    const res = await fetch(
      `https://api.npmjs.org/downloads/point/last-month/${pkg}`
    );

    if (!res.ok) {
      return {
        level: "unknown",
        message: chalk.gray("Could not fetch popularity data"),
        downloads: 0,
      };
    }

    const data = await res.json();
    const downloads = data.downloads || 0;

    let level = "ok";
    let message = chalk.green(
      `Downloads last month: ${downloads.toLocaleString()}`
    );

    if (downloads > 5_000_000) {
      level = "excellent";
      message = chalk.cyanBright(
        `Key ecosystem project (${downloads.toLocaleString()} downloads)`
      );
    } else if (downloads > 500_000) {
      level = "good";
      message = chalk.green(
        `Popular package (${downloads.toLocaleString()} downloads)`
      );
    } else if (downloads < 10_000) {
      level = "warning";
      message = chalk.yellow(
        `Low popularity (${downloads.toLocaleString()} downloads)`
      );
    }

    return { level, message, downloads };
  } catch {
    return {
      level: "unknown",
      message: chalk.gray("Could not fetch popularity data"),
      downloads: 0,
    };
  }
}

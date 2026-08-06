import chalk from "chalk";

export function checkLastUpdate(versionReleaseDate: string | undefined) {
  if (!versionReleaseDate) {
    return {
      level: "unknown",
      message: chalk.gray("Release date for this version unavailable"),
    };
  }

  const release = new Date(versionReleaseDate);
  const now = new Date();
  const diffDays = Math.floor((now.getTime() - release.getTime()) / (1000 * 60 * 60 * 24));

  if (diffDays < 2) {
    return {
      level: "warning",
      message: chalk.yellow(
        `⚠ This version was released less than 2 days ago (${release.toISOString()})`
      ),
    };
  }
  if (diffDays > 21 && diffDays < 51) {
    return {
      level: "warning",
      message: chalk.yellow(
        `⚠ This version was released more than 21 days ago (${release.toISOString()})`
      ),
    };
  }
  if (diffDays > 50) {
    return {
      level: "critical",
      message: chalk.red(
        `⚠ This version was released more than 50 days ago (${release.toISOString()})`
      ),
    };
  }

  return {
    level: "ok",
    message: chalk.green(
      `Version released on ${release.toISOString()} (${diffDays} days ago)`
    ),
  };
}


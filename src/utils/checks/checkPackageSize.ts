import chalk from "chalk";

export function checkPackageSize(latestMeta: any) {
  const size = latestMeta?.dist?.unpackedSize;

  if (!size) {
    return {
      level: "warning",
      message: chalk.yellow("Package size information is unavailable"),
      size: null,
    };
  }

  if (size > 10_000_000) {
    return {
      level: "critical",
      message: chalk.red(
        `Package is very large (${Math.round(size / 1024 / 1024)} MB unpacked)`,
      ),
      size,
    };
  }

  if (size > 5_000_000) {
    return {
      level: "warning",
      message: chalk.yellow(
        `Package is large (${Math.round(size / 1024 / 1024)} MB unpacked)`,
      ),
      size,
    };
  }

  return {
    level: "ok",
    message: chalk.green(
      `Package size: ${Math.round(size / 1024 / 1024 * 10) / 10} MB unpacked`,
    ),
    size,
  };
}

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

  // CRITICAL: > 10 MB unpacked
  // Reality: Only extremely large frameworks or packages containing binary files
  // reach this size. Anything above this is very unusual and may
  // indicate hidden payloads, obfuscated code, or unnecessary files.
  if (size > 10_000_000) {
    return {
      level: "critical",
      message: chalk.red(
        `Package is very large (${Math.round(size / 1024 / 1024)} MB unpacked)`,
      ),
      size,
    };
  }

  // WARNING: > 5 MB unpacked
  // Reality: Most npm packages are under 1 MB.
  // Large frameworks (Next.js, Angular, Prisma) range from 2–5 MB.
  // Anything over 5 MB is unusual and should be investigated.
  if (size > 5_000_000) {
    return {
      level: "warning",
      message: chalk.yellow(
        `Package is large (${Math.round(size / 1024 / 1024)} MB unpacked)`,
      ),
      size,
    };
  }

  // OK: <= 5 MB
  // Reality: This is the typical range for 90% of all npm packages.
  return {
    level: "ok",
    message: chalk.green(
      `Package size: ${Math.round(size / 1024 / 1024 * 10) / 10} MB unpacked`,
    ),
    size,
  };
}

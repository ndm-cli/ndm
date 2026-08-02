import chalk from "chalk";

export function checkInstallScripts(pkgJson: any) {
  const scripts = pkgJson?.scripts || {};
  const dangerous = ["install", "preinstall", "postinstall"].filter(
    (s) => scripts[s],
  );

  if (dangerous.length > 0) {
    return {
      level: "warning",
      message: chalk.yellow(
        `Package defines install-related scripts: ${dangerous.join(", ")}`,
      ),
    };
  }

  return {
    level: "ok",
    message: chalk.green("No install-related scripts detected in package.json"),
  };
}

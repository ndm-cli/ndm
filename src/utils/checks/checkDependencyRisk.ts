import chalk from "chalk";

export function checkDependencyRisk(pkgJson: any) {
  const deps = Object.keys(pkgJson?.dependencies || {});
  const devDeps = Object.keys(pkgJson?.devDependencies || {});
  const total = deps.length + devDeps.length;

  if (total === 0) {
    return {
      level: "ok",
      message: chalk.green("Package has no declared dependencies"),
      total,
    };
  }

  if (total > 80) {
    return {
      level: "critical",
      message: chalk.red(
        `Package has a very large dependency graph (${total} dependencies)`,
      ),
      total,
    };
  }

  if (total > 40) {
    return {
      level: "warning",
      message: chalk.yellow(
        `Package has a large dependency graph (${total} dependencies)`,
      ),
      total,
    };
  }

  return {
    level: "ok",
    message: chalk.green(`Dependencies: ${total} total`),
    total,
  };
}

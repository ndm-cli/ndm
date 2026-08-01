import chalk from "chalk";

export function checkMaintainerChange(data: any) {
  const versions = Object.values(data.versions || {});
  if (versions.length < 3) return null;

  const lastThree = versions.slice(-3);

  const maintainers = lastThree.map((v: any) =>
    (v.maintainers || []).map((m: any) => m.name)
  );

  const changed =
    JSON.stringify(maintainers[0]) !== JSON.stringify(maintainers[1]) ||
    JSON.stringify(maintainers[1]) !== JSON.stringify(maintainers[2]);

  if (changed) {
    return {
      level: "warning",
      message: chalk.yellowBright("⚠ Maintainers changed in the last versions"),
      maintainers,
    };
  }

  return {
    level: "ok",
    message: chalk.green("Maintainers stable across last versions"),
    maintainers,
  };
}

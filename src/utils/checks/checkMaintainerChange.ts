import chalk from "chalk";

export function checkMaintainerChange(data: any, selectedVersion: string) {
  const versions = data.versions || {};
  const time = data.time || {};

  // Extract only version timestamps
  const versionTimes = Object.entries(time)
    .filter(([key]) => versions[key]) // only real versions
    .map(([version, date]) => ({ version, date: new Date(date as string) }))
    .sort((a, b) => a.date.getTime() - b.date.getTime());

  const index = versionTimes.findIndex(v => v.version === selectedVersion);

  if (index <= 0) {
    return {
      level: "unknown",
      message: chalk.gray("Not enough version history to evaluate maintainer changes"),
    };
  }

  const prevVersion = versionTimes[index - 1].version;

  const currentMaintainers = versions[selectedVersion]?.maintainers || [];
  const previousMaintainers = versions[prevVersion]?.maintainers || [];

  const changed =
    JSON.stringify(currentMaintainers) !== JSON.stringify(previousMaintainers);

  if (changed) {
    return {
      level: "warning",
      message: chalk.yellow(
        `Maintainers changed between ${prevVersion} → ${selectedVersion}`
      ),
    };
  }

  return {
    level: "ok",
    message: chalk.green("Maintainers stable for this version"),
  };
}


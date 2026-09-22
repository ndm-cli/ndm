import chalk from "chalk";

export function checkMaintainerChange(data: any, selectedVersion: string) {
  const versions = data.versions || {};
  const time = data.time || {};

  const versionTimes = Object.entries(time)
    .filter(([key]) => versions[key])
    .map(([version, date]) => ({ version, date: new Date(date as string) }))
    .sort((a, b) => a.date.getTime() - b.date.getTime());

  const index = versionTimes.findIndex((v) => v.version === selectedVersion);

  if (index <= 0) {
    return {
      level: "unknown",
      message: chalk.gray("Not enough version history to evaluate maintainer changes"),
    };
  }

  const windowStart = Math.max(0, index - 10);
  const previousVersions = versionTimes.slice(windowStart, index);

  const currentMaintainers = versions[selectedVersion]?.maintainers || [];

  // HYBRID MODE: If fewer than 3 previous versions old behavior
  if (previousVersions.length < 3) {
    const previousVersion = previousVersions.at(-1);

    if (previousVersion === undefined) {
      return {
        level: "unknown",
        message: chalk.gray("Not enough version history to evaluate maintainer changes"),
      };
    }

    const prevVersion = previousVersion.version;
    const prevMaintainers = versions[prevVersion]?.maintainers || [];

    const changed = JSON.stringify(currentMaintainers) !== JSON.stringify(prevMaintainers);

    if (changed) {
      return {
        level: "warning",
        message: chalk.yellow(`Maintainers changed between ${prevVersion} → ${selectedVersion}`),
      };
    }

    return {
      level: "ok",
      message: chalk.green("Maintainers stable for this version"),
    };
  }

  // NEW SYSTEM: full stability analysis
  const cleanVersions = previousVersions.filter((v) => {
    const m = versions[v.version]?.maintainers;
    if (!Array.isArray(m) || m.length === 0) return false;
    const valid = m.every((x) => typeof x === "object" && (x.email || x.name));
    return valid;
  });

  const historyCount: Record<string, number> = {};

  for (const entry of cleanVersions) {
    const prevMaintainers = versions[entry.version]?.maintainers || [];
    for (const m of prevMaintainers) {
      const id = m.email || m.name || m;
      historyCount[id] = (historyCount[id] || 0) + 1;
    }
  }

  let newMaintainers: string[] = [];
  let weakMaintainers: string[] = [];

  for (const m of currentMaintainers) {
    const id = m.email || m.name || m;
    const count = historyCount[id] || 0;

    if (count === 0) newMaintainers.push(id);
    else if (count < 5) weakMaintainers.push(id);
  }

  if (newMaintainers.length > 0) {
    return {
      level: "warning",
      message: chalk.yellow(`New maintainers detected: ${newMaintainers.join(", ")}`),
    };
  }

  if (weakMaintainers.length > 0) {
    return {
      level: "warning",
      message: chalk.yellow(
        `Maintainers with weak historical presence: ${weakMaintainers.join(", ")}`
      ),
    };
  }

  return {
    level: "ok",
    message: chalk.green(`Maintainers stable across the last ${cleanVersions.length} versions`),
  };
}

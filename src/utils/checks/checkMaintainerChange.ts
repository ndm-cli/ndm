import chalk from "chalk";

export function checkMaintainerChange(data: any, selectedVersion: string) {
  const versions = data.versions || {};
  const time = data.time || {};

  // Extract real versions with timestamps
  const versionTimes = Object.entries(time)
    .filter(([key]) => versions[key]) // only versions that exist
    .map(([version, date]) => ({ version, date: new Date(date as string) }))
    .sort((a, b) => a.date.getTime() - b.date.getTime());

  const index = versionTimes.findIndex(v => v.version === selectedVersion);

  if (index <= 0) {
    return {
      level: "unknown",
      message: chalk.gray("Not enough version history to evaluate maintainer changes"),
    };
  }

  // Look back 10 versions max
  const windowStart = Math.max(0, index - 10);
  const previousVersions = versionTimes.slice(windowStart, index);

  // Filter out versions with missing or malformed maintainer data
  const cleanVersions = previousVersions.filter(v => {
    const m = versions[v.version]?.maintainers;

    // Skip versions with no maintainers
    if (!Array.isArray(m) || m.length === 0) return false;

    // Skip versions with malformed maintainer objects
    const valid = m.every(x => typeof x === "object" && (x.email || x.name));
    if (!valid) return false;

    return true;
  });

  const currentMaintainers = versions[selectedVersion]?.maintainers || [];

  // Build historical maintainer frequency map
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
  let stableMaintainers: string[] = [];

  for (const m of currentMaintainers) {
    const id = m.email || m.name || m;
    const count = historyCount[id] || 0;

    if (count === 0) newMaintainers.push(id);
    else if (count < 5) weakMaintainers.push(id);
    else stableMaintainers.push(id);
  }

  // Decision logic
  if (newMaintainers.length > 0) {
    return {
      level: "warning",
      message: chalk.yellow(
        `New maintainers detected: ${newMaintainers.join(", ")}`
      ),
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
    message: chalk.green(
      `Maintainers stable across the last ${cleanVersions.length} versions`
    ),
  };
}

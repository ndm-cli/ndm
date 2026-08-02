export function calculateRiskScore(checks: any[]) {
  let score = 0;

  for (const c of checks) {
    if (!c) {
      score += 15; // missing data = suspicious
      continue;
    }

    if (c.level === "critical") score += 35;
    if (c.level === "warning") score += 20;
    if (c.level === "malicious") score += 60;

    // Extra nuance: dependency count
    if (typeof c.total === "number") {
      if (c.total > 80) score += 20;
      else if (c.total > 40) score += 10;
    }
    if (c.target) {
      // typosquatting detected
      if (c.level === "critical") score += 35;
      if (c.level === "warning") score += 15;
    }

    // Extra nuance: package size
    if (typeof c.size === "number") {
      if (c.size > 10_000_000) score += 20;
      else if (c.size > 5_000_000) score += 10;
    }
  }

  return Math.min(score, 100);
}

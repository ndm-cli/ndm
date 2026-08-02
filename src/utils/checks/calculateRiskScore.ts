export function calculateRiskScore(checks: any[]) {
  let score = 0;

  for (const c of checks) {
    if (!c) {
      score += 20;
      continue;
    }

    if (c.level === "critical") score += 40;
    if (c.level === "warning") score += 20;
    if (c.level === "malicious") score += 60;

  }

  return Math.min(score, 100);
}

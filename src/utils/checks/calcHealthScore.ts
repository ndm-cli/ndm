export function calcHealthScore(checks: any) {
  let score = 0;

  if (checks.security?.level === "ok") score += 25;
  if (checks.security?.level === "critical") score += 0;
  if (checks.security?.level === "malicious") score -= 20;

  if (checks.popularity?.level === "excellent") score += 25;
  if (checks.popularity?.level === "good") score += 20;
  if (checks.popularity?.level === "warning") score += 5;

  if (checks.maintenance?.level === "ok") score += 25;
  if (checks.maintenance?.level === "warning") score += 10;

  if (checks.community?.level === "ok") score += 25;
  if (checks.community?.level === "warning") score += 10;

  return Math.min(Math.max(score, 0), 100);
}

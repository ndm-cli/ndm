export function calcHealthScore(checks: any) {
  let score = 0;

  // Security (Snyk)
  if (checks.security?.level === "ok") score += 30;
  if (checks.security?.level === "critical") score += 5;
  if (checks.security?.level === "malicious") score -= 20;

  // Popularity
  if (checks.popularity?.level === "excellent") score += 25;
  if (checks.popularity?.level === "good") score += 18;
  if (checks.popularity?.level === "warning") score += 5;

  // Maintenance (repoAge + lastUpdate)
  if (checks.maintenance?.level === "ok") score += 25;
  if (checks.maintenance?.level === "warning") score += 10;
  if (checks.maintenance?.level === "critical") score -= 25;

  // Community (maintainer stability)
  if (checks.community?.level === "ok") score += 20;
  if (checks.community?.level === "warning") score += 8;

  // Typosquatting
  if (checks.typosquatting?.level === "ok") score += 5;
  if (checks.typosquatting?.level === "warning") score -= 10;
  if (checks.typosquatting?.level === "critical") score -= 25;

  // Install scripts
  if (checks.installScripts?.level === "ok") score += 5;
  if (checks.installScripts?.level === "warning") score -= 10;

  // Dependency risk
  if (checks.dependencyRisk?.level === "ok") score += 5;
  if (checks.dependencyRisk?.level === "warning") score -= 5;
  if (checks.dependencyRisk?.level === "critical") score -= 15;

  // Package size
  if (checks.packageSize?.level === "ok") score += 5;
  if (checks.packageSize?.level === "warning") score -= 5;
  if (checks.packageSize?.level === "critical") score -= 15;

  return Math.min(Math.max(score, 0), 100);
}

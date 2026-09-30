export function calcHealthScore(checks: any) {
  let score = 0;

  // RepoAge
  if (checks.repoAge?.level === "ok") score += 5;
  if (checks.repoAge?.level === "warning") score -= 5;
  if (checks.repoAge?.level === "critical") score -= 10;

  // LastUpdate
  if (checks.lastUpdate?.level === "ok") score += 10;
  if (checks.lastUpdate?.level === "warning") score -= 5;
  if (checks.lastUpdate?.level === "critical") score -= 10;

  // MaintainerChanges
  if (checks.maintainerChange?.level === "ok") score += 15;
  if (checks.maintainerChange?.level === "warning") score -= 10;
  if (checks.maintainerChange?.level === "critical") score -= 15;

  // Security (Snyk)
  if (checks.security?.level === "ok") score += 30;
  if (checks.security?.level === "critical") score -= 10;
  if (checks.security?.level === "malicious") score -= 35;

  // Version Security (npmjs.org)
  if (checks.versionSecurity?.level === "ok") score += 10;
  if (checks.versionSecurity?.level === "warning") score -= 5;
  if (checks.versionSecurity?.level === "critical") score -= 15;

  // OSV Vulns
  if (checks.osv?.level === "ok") score += 20;
  if (checks.osv?.level === "warning") score -= 10;
  if (checks.osv?.level === "critical") score -= 20;
  if (checks.osv?.level === "malicious") score -= 35;

  // Popularity
  if (checks.popularity?.level === "excellent") score += 10;
  if (checks.popularity?.level === "good") score += 5;
  if (checks.popularity?.level === "warning") score -= 5;

  // Maintenance (repoAge + lastUpdate)
  if (checks.maintenance?.level === "ok") score += 10;
  if (checks.maintenance?.level === "warning") score -= 5;
  if (checks.maintenance?.level === "critical") score -= 10;

  // Typosquatting
  if (checks.typosquatting?.level === "ok") score += 5;
  if (checks.typosquatting?.level === "warning") score -= 5;
  if (checks.typosquatting?.level === "critical") score -= 10;

  // Install scripts
  if (checks.installScripts?.level === "ok") score += 5;
  if (checks.installScripts?.level === "warning") score -= 10;

  // Dependency risk
  if (checks.dependencyRisk?.level === "ok") score += 10;
  if (checks.dependencyRisk?.level === "warning") score -= 5;
  if (checks.dependencyRisk?.level === "critical") score -= 15;

  // Package size
  if (checks.packageSize?.level === "ok") score += 5;
  if (checks.packageSize?.level === "warning") score -= 5;
  if (checks.packageSize?.level === "critical") score -= 8;

  return Math.min(Math.max(score, 0), 100);
}

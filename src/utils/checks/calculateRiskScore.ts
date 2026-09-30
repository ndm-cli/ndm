export function calculateRiskScore(checks: any) {
  let score = 0;

  // --- RepoAge ---
  if (checks.repoAge?.level === "ok") score -= 5;
  if (checks.repoAge?.level === "warning") score += 5;
  if (checks.repoAge?.level === "critical") score += 15;

  // --- LastUpdate ---
  if (checks.lastUpdate?.level === "ok") score -= 10;
  if (checks.lastUpdate?.level === "warning") score += 10;
  if (checks.lastUpdate?.level === "critical") score += 25;

  // --- MaintainerChanges ---
  if (checks.maintainerChange?.level === "ok") score -= 15;
  if (checks.maintainerChange?.level === "warning") score += 10;
  if (checks.maintainerChange?.level === "critical") score += 25;

  // --- Security (Snyk) ---
  if (checks.security?.level === "ok") score -= 30;
  if (checks.security?.level === "critical") score += 35;
  if (checks.security?.level === "malicious") score += 60;

  // --- Version Security (npmjs.org) ---
  if (checks.versionSecurity?.level === "ok") score -= 20;
  if (checks.versionSecurity?.level === "warning") score += 15;
  if (checks.versionSecurity?.level === "critical") score += 35;

  // OSV Vulns
  if (checks.osv?.level === "ok") score -= 15;
  if (checks.osv?.level === "warning") score += 5;
  if (checks.osv?.level === "critical") score += 25;
  if (checks.osv?.level === "malicious") score += 65;

  // --- Popularity ---
  if (checks.popularity?.level === "excellent") score -= 5;
  if (checks.popularity?.level === "good") score -= 2;
  if (checks.popularity?.level === "warning") score += 10;

  // --- Maintenance (repoAge + lastUpdate) ---
  if (checks.maintenance?.level === "ok") score -= 20;
  if (checks.maintenance?.level === "warning") score += 10;
  if (checks.maintenance?.level === "critical") score += 35;

  // --- Typosquatting ---
  if (checks.typosquatting?.level === "ok") score -= 5;
  if (checks.typosquatting?.level === "warning") score += 10;
  if (checks.typosquatting?.level === "critical") score += 20;

  // --- Install scripts ---
  if (checks.installScripts?.level === "ok") score -= 5;
  if (checks.installScripts?.level === "warning") score += 15;

  // --- Dependency risk ---
  if (checks.dependencyRisk?.level === "ok") score -= 5;
  if (checks.dependencyRisk?.level === "warning") score += 5;
  if (checks.dependencyRisk?.level === "critical") score += 15;

  // --- Package size ---
  if (checks.packageSize?.level === "ok") score -= 5;
  if (checks.packageSize?.level === "warning") score += 5;
  if (checks.packageSize?.level === "critical") score += 10;

  return Math.min(Math.max(score, 0), 100);
}

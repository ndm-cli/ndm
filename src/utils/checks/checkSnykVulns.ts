import chalk from "chalk";

export async function checkSnykVulns(pkg: string) {
  const url = `https://security.snyk.io/package/npm/${pkg}`;
  const res = await fetch(url);

  if (!res.ok) {
    return {
      level: "unknown",
      message: chalk.gray("Could not fetch Snyk vulnerability data"),
      vulns: [],
      snykScore: null,
      snykCategories: null,
    };
  }

  const html = await res.text();

  // -------------------------------
  // 1) MALICIOUS PACKAGE DETECTION
  // -------------------------------
  if (html.includes("Malicious Package")) {
    return {
      level: "malicious",
      message: chalk.redBright("⚠ This package is marked as MALICIOUS by Snyk"),
      vulns: ["MALICIOUS PACKAGE"],
      snykScore: 0,
      snykCategories: {
        security: 0,
        popularity: 0,
        maintenance: 0,
        community: 0,
      },
    };
  }

  // -------------------------------
  // 2) CVE VULNERABILITY DETECTION
  // -------------------------------
  const vulnRegex = /<a href="\/vuln\/npm\/[^"]+">([^<]+)<\/a>/g;
  const vulns: string[] = [];
  let match;

  while ((match = vulnRegex.exec(html)) !== null) {
    vulns.push(match[1]);
  }

  // -------------------------------
  // 3) HEALTH SCORE DETECTION
  // -------------------------------
  const scoreRegex = /Package Health Score.*?(\d{1,3})\/100/;
  const scoreMatch = html.match(scoreRegex);
  const snykScore = scoreMatch ? parseInt(scoreMatch[1], 10) : null;

  // -------------------------------
  // 4) CATEGORY SCORES
  // -------------------------------
  function extractCategory(name: string) {
    const regex = new RegExp(`${name}.*?(\\d{1,3})\\/100`);
    const m = html.match(regex);
    return m ? parseInt(m[1], 10) : null;
  }

  const snykCategories = {
    security: extractCategory("Security"),
    popularity: extractCategory("Popularity"),
    maintenance: extractCategory("Maintenance"),
    community: extractCategory("Community"),
  };

  // -------------------------------
  // 5) RESULT CLASSIFICATION
  // -------------------------------
  if (vulns.length > 0) {
    return {
      level: "critical",
      message: chalk.redBright(`⚠ ${vulns.length} known vulnerabilities found`),
      vulns,
      snykScore,
      snykCategories,
    };
  }

  // No CVEs, no malware → OK
  return {
    level: "ok",
    message: chalk.green("No known Snyk vulnerabilities"),
    vulns: [],
    snykScore,
    snykCategories,
  };
}

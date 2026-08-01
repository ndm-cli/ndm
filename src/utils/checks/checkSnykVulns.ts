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

  // 1) MALICIOUS PACKAGE DETECTION
  if (html.includes("Malicious Package")) {
    return {
      level: "malicious",
      message: chalk.redBright("⚠ This package is marked as MALICIOUS by Snyk"),
      vulns: ["MALICIOUS PACKAGE"],
      snykScore: 0,
      snykCategories: {
        security: "Malicious",
        popularity: "Unknown",
        maintenance: "Unknown",
        community: "Unknown",
      },
    };
  }

  // 2) CVE VULNERABILITY DETECTION
  const vulnRegex = /<a href="\/vuln\/npm\/[^"]+">([^<]+)<\/a>/g;
  const vulns: string[] = [];
  let match;

  while ((match = vulnRegex.exec(html)) !== null) {
    vulns.push(match[1]);
  }

  // 3) HEALTH SCORE DETECTION (numerisch)
  const scoreRegex = /Package Health Score[^]*?(\d{1,3})\/100/;
  const scoreMatch = html.match(scoreRegex);
  const snykScore = scoreMatch ? parseInt(scoreMatch[1], 10) : null;

  // 4) CATEGORY LABELS (Strings)
  function extractCategoryLabel(name: string) {
    // z.B. "security\nNo known security issues"
    const regex = new RegExp(`${name}\\s*([A-Za-z ]+)`, "i");
    const m = html.match(regex);
    return m ? m[1].trim() : null;
  }

  const snykCategories = {
    security: extractCategoryLabel("security"),
    popularity: extractCategoryLabel("popularity"),
    maintenance: extractCategoryLabel("maintenance"),
    community: extractCategoryLabel("community"),
  };

  // 5) RESULT CLASSIFICATION
  if (vulns.length > 0) {
    return {
      level: "critical",
      message: chalk.redBright(`⚠ ${vulns.length} known vulnerabilities found`),
      vulns,
      snykScore,
      snykCategories,
    };
  }

  return {
    level: "ok",
    message: chalk.green("No known Snyk vulnerabilities"),
    vulns: [],
    snykScore,
    snykCategories,
  };
}

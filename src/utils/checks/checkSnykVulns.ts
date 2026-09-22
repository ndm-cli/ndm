import chalk from "chalk";

export async function checkSnykVulns(pkg: string) {
  try {
    const encoded = encodeURIComponent(pkg);

    const url = `https://security.snyk.io/package/npm/${encoded}`;
    const res = await fetch(url);

    if (!res.ok) {
      return {
        level: "unknown",
        message: chalk.gray("Could not fetch Snyk vulnerability data"),
        vulns: [],
        snykScore: null,
        moreInfo: url,
      };
    }

    const html = await res.text();

    // Malware detection
    if (html.includes("Malicious Package")) {
      return {
        level: "malicious",
        message: chalk.redBright("⚠ This package is marked as MALICIOUS by Snyk"),
        vulns: ["MALICIOUS PACKAGE"],
        snykScore: 0,
        moreInfo: url,
      };
    }

    // CVE detection
    const vulnRegex = /<a href="\/vuln\/npm\/[^"]+">([^<]+)<\/a>/g;
    const vulns: string[] = [];
    let match;
    while ((match = vulnRegex.exec(html)) !== null) {
      const vulnerability = match[1];

      if (vulnerability !== undefined) {
        vulns.push(vulnerability);
      }
    }

    // Health score
    const scoreRegex = /Package Health Score[^]*?(\d{1,3})\/100/;
    const scoreMatch = html.match(scoreRegex);

    const snykScore = scoreMatch?.[1] !== undefined ? parseInt(scoreMatch[1], 10) : null;

    return {
      level: vulns.length > 0 ? "critical" : "ok",
      message:
        vulns.length > 0
          ? chalk.redBright(`⚠ ${vulns.length} known vulnerabilities found`)
          : chalk.green("No known Snyk vulnerabilities"),
      vulns,
      snykScore,
      moreInfo: url,
    };
  } catch (error) {
    return {
      er: true,
      error: error,
    };
  }
}

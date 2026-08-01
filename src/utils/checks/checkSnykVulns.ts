import chalk from "chalk";

export async function checkSnykVulns(pkg: string) {
  const res = await fetch(`https://security.snyk.io/package/npm/${pkg}`);
  if (!res.ok) {
    return {
      level: "unknown",
      message: chalk.gray("Could not fetch Snyk vulnerability data"),
      vulns: [],
    };
  }

  const html = await res.text();

  const regex = /<a href="\/vuln\/npm\/[^"]+">([^<]+)<\/a>/g;
  const vulns = [];
  let match;

  while ((match = regex.exec(html)) !== null) {
    vulns.push(match[1]);
  }

  if (vulns.length === 0) {
    return {
      level: "ok",
      message: chalk.green("No known Snyk vulnerabilities"),
      vulns: [],
    };
  }

  return {
    level: "critical",
    message: chalk.redBright(`⚠ ${vulns.length} known vulnerabilities found`),
    vulns,
  };
}

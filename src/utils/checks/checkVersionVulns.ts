import chalk from "chalk";

export async function checkVersionVulns(pkg: string, version: string) {
  let url;

  try {
    url = new URL(
      `${encodeURIComponent(pkg)}/${encodeURIComponent(version)}`,
      "https://registry.npmjs.org/"
    );
  } catch {
    return {
      level: "unknown",
      message: chalk.gray("Could not fetch version-specific vulnerability data"),
      vulns: [],
    };
  }

  try {
    const res = await fetch(url);

    if (!res.ok) {
      return {
        level: "unknown",
        message: chalk.gray("Could not fetch version-specific vulnerability data"),
        vulns: [],
      };
    }

    const data = await res.json();

    // NPM sometimes marks vulnerable versions as deprecated
    if (data.deprecated) {
      return {
        level: "critical",
        message: chalk.redBright(`⚠ This version is deprecated: ${data.deprecated}`),
        vulns: [{ id: "deprecated", title: data.deprecated }],
      };
    }

    // Some packages include a vulnerabilities array
    if (Array.isArray(data.vulnerabilities) && data.vulnerabilities.length > 0) {
      return {
        level: "critical",
        message: chalk.redBright(`⚠ This version has known vulnerabilities`),
        vulns: data.vulnerabilities,
      };
    }

    return {
      level: "ok",
      message: chalk.green("No version-specific vulnerabilities found"),
      vulns: [],
    };
  } catch {
    return {
      level: "unknown",
      message: chalk.gray("Could not fetch version-specific vulnerability data"),
      vulns: [],
    };
  }
}

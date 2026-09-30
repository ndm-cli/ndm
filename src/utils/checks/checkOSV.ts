import chalk from "chalk";

type OSVLevel = "ok" | "warning" | "critical" | "malicious";

interface OSVResult {
  level: OSVLevel;
  message: string;
  vulns: string[];
  moreInfo?: string[];
}

interface OSVVulnerability {
  id: string;
  aliases?: string[];
  database_specific?: {
    malicious?: boolean;
  };
  severity?: Array<{
    type: string;
    score: string;
  }>;
  references?: Array<{
    type: string;
    url: string;
  }>;
}

export async function checkOSV(pkg: string, version: string): Promise<OSVResult> {
  try {
    const response = await fetch("https://api.osv.dev/v1/query", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        package: {
          name: pkg,
          ecosystem: "npm",
        },
        version,
      }),
    });

    if (!response.ok) {
      throw new Error(`OSV request failed: ${response.status}`);
    }

    const data = (await response.json()) as {
      vulns?: OSVVulnerability[];
    };

    const vulns = data.vulns ?? [];

    if (vulns.length === 0) {
      return {
        level: "ok",
        message: chalk.greenBright("✓ No known vulnerabilities found in OSV"),
        vulns: [],
      };
    }

    const isMalicious = vulns.some((v) => v.database_specific?.malicious === true);

    if (isMalicious) {
      const urls = vulns.flatMap((v) => v.references ?? []).map((r) => r.url);

      return {
        level: "malicious",
        message: chalk.redBright("⚠ This package is marked as MALICIOUS by OSV"),
        vulns: ["MALICIOUS PACKAGE"],
        moreInfo: urls,
      };
    }

    let highestCvss = 0;

    for (const vuln of vulns) {
      for (const severity of vuln.severity ?? []) {
        const score = Number.parseFloat(severity.score);

        if (!Number.isNaN(score)) {
          highestCvss = Math.max(highestCvss, score);
        }
      }
    }

    const ids = vulns.map((v) => v.id);

    if (highestCvss >= 9) {
      return {
        level: "critical",
        message: chalk.redBright(`⚠ ${vulns.length} critical vulnerabilities found`),
        vulns: ids,
        moreInfo: vulns.flatMap((v) => v.references ?? []).map((r) => r.url),
      };
    }

    return {
      level: "warning",
      message: chalk.yellowBright(`⚠ ${vulns.length} vulnerabilities found`),
      vulns: ids,
      moreInfo: vulns.flatMap((v) => v.references ?? []).map((r) => r.url),
    };
  } catch (error) {
    return {
      level: "warning",
      message: chalk.yellowBright(
        `⚠ Failed to query OSV: ${error instanceof Error ? error.message : String(error)}`
      ),
      vulns: [],
    };
  }
}

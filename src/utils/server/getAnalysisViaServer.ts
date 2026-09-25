import chalk from "chalk";
import { ndmConfig } from "../config";

interface AnalysisResult {
  package: string;
  version: string;
  cached: boolean;
  analysis: {
    status: "success" | "error";
    output: string;
  };
  created_at: string;
  duration_ms: number;
}

// get dynamic analysis
export async function getAnalysisViaServer(pkg: string, version: string) {
  const server = ndmConfig.get("server");

  console.log(
    chalk.greenBright(
      `NDM will request analysis from: ${chalk.cyan(server)}\n` +
        `Package: ${chalk.cyan(pkg)}\n` +
        `Version: ${chalk.cyan(version)}`
    )
  );

  try {
    const res = await fetch(`${server}/analyze/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        package: pkg,
        version: version,
      }),
    });

    if (!res.ok) {
      throw new Error(`${res.status} ${res.statusText}`);
    }

    const rawResponse = await res.clone().text();
    const data: AnalysisResult = await res.json();

    console.log(chalk.whiteBright("\nServer response:\n"));
    try {
      const gray: string = "#424141";
      console.log(chalk.bgHex(gray)("Package:"), chalk.yellowBright(data.package));
      console.log(chalk.bgHex(gray)("Version:"), chalk.yellowBright(data.version));
      console.log(chalk.bgHex(gray)("Status:"), chalk.greenBright(data.analysis.status));
      console.log(chalk.bgHex(gray)("Output:"), chalk.white(data.analysis.output));

      console.log(chalk.gray("\nRaw server response:"));
      console.log(chalk.gray(rawResponse));
    } catch (error) {
      console.error(
        chalk.red(`Request failed: ${error instanceof Error ? error.message : String(error)}`)
      );

      process.exit(1);
    }
  } catch (error) {
    console.error(
      chalk.red(`Request failed: ${error instanceof Error ? error.message : String(error)}`)
    );

    process.exit(1);
  }
}

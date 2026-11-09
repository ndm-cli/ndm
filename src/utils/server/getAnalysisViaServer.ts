import chalk from "chalk";
import { ndmConfig } from "../config";
import { EventSource } from "eventsource";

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

interface AnalysisStartResult {
  job_id: string;
  status: "started" | "error";
}

interface StausUpdate {
  job_id: string;
  status: {status: string}; // Data structure probably a bit stupid, could be improved in the future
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

    if (res.status === 200) {
      console.log(chalk.greenBright("Analysis"), chalk.yellowBright("cached"), chalk.greenBright(" need to wait for SSE events."));
      const data: AnalysisResult = await res.json();
      console.log(chalk.greenBright("Analysis Result:"));
      console.log(chalk.bgHex("#424141")("Package:"), chalk.yellowBright(data.package));
      console.log(chalk.bgHex("#424141")("Version:"), chalk.yellowBright(data.version));
      console.log(chalk.bgHex("#424141")("Status:"), chalk.greenBright(data.analysis.status));
      console.log(chalk.bgHex("#424141")("Output:"), chalk.white(data.analysis.output));
      return;
    }

    //const rawResponse = await res.clone().text();
    const data: AnalysisStartResult = await res.json();
    const jobID = data.job_id;

    const evtSource = new EventSource(`${server}/status/${jobID}`);
    console.log("SSE connection opened");

    evtSource.onopen = () => {
      console.log("SSE OPEN");
    };

    evtSource.addEventListener("status", (event) => {
      const data = JSON.parse(event.data);
      const statusUpdate: StausUpdate = {
        job_id: data.job_id,
        status: data.status,
      };

      console.log("\n Status Update:");
      console.log(chalk.bgHex("#424141")("Job id:"), chalk.yellowBright(statusUpdate.job_id));
      console.log(chalk.bgHex("#424141")("Status:"), chalk.greenBright(statusUpdate.status.status));
    });

    await new Promise<void>((resolve, reject) => {
      evtSource.addEventListener("completed", (event) => {

        console.log(event.data);
        evtSource.close();
        resolve();
      });

      evtSource.onerror = (error) => {
        evtSource.close();
        reject(error);
      };
    });

    /*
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
     */
  } catch (error) {
    console.error(
      chalk.red(`Request failed: ${error instanceof Error ? error.message : String(error)}`)
    );

    process.exit(1);
  }
}

import chalk from "chalk";
import { ndmConfig } from "../config";
import { EventSource } from "eventsource";
import { AnalysisCompleted, AnalysisResult, AnalysisStartResult, StausUpdate } from "./types";

//Set the colors so that they can easily be swapped.
const grayColor = chalk.hex("#626161");
const yellowColor = chalk.hex("#f1f127");

// get dynamic analysis
export async function getAnalysisViaServer(pkg: string, version: string) {
  const server = ndmConfig.get("server");
  const apiKey = ndmConfig.get("apikey") as string;

  console.log(
    chalk.greenBright(
      `NDM will request analysis from: ${chalk.cyan(server)}\n` +
        `Package: ${chalk.cyan(pkg)}\n` +
        `Version: ${chalk.cyan(version)}`
    )
  );

  try {
    const headers: HeadersInit = {
      "Content-Type": "application/json",
    };

    if (apiKey !== "") {
      headers["X-API-Key"] = apiKey;
    }

    const res = await fetch(`${server}/analyze/`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        package: pkg,
        version,
      }),
    });

    if (!res.ok) {
      console.error(chalk.red(`Request failed: ${res.status} ${res.statusText}`));
      process.exit(1);
    }

    if (res.status === 200) {
      console.log(
        chalk.greenBright("Analysis"),
        chalk.yellowBright("cached"),
        chalk.greenBright(" need to wait for SSE events.")
      );
      const data: AnalysisResult = await res.json();

      console.log(chalk.greenBright("Analysis Result:"));
      console.log(grayColor("Package:"), chalk.yellowBright(data.package));
      console.log(grayColor("Version:"), chalk.yellowBright(data.version));
      console.log(grayColor("Status:"), chalk.greenBright(data.analysis.status));
      console.log(grayColor("Implementation:"), chalk.gray(data.analysis.implementation));

      if (data.analysis.metrics.code) {
        console.log(yellowColor(data.analysis.metrics.message));
      } else {
        console.log(grayColor("Metrics:"));
        console.log(
          yellowColor("Data Access:"),
          chalk.white(JSON.stringify(data.analysis.metrics.data_access, null, 2))
        );
        console.log(
          yellowColor("Network:"),
          chalk.white(JSON.stringify(data.analysis.metrics.network, null, 2))
        );
        console.log(
          yellowColor("Process:"),
          chalk.white(JSON.stringify(data.analysis.metrics.process, null, 2))
        );
        console.log(
          grayColor("Data Quality:"),
          chalk.white(JSON.stringify(data.analysis.metrics.data_quality, null, 2))
        );
        console.log(grayColor("Created at:"), chalk.gray(data.created_at));
        console.log(grayColor("Duration (ms):"), chalk.gray(data.duration_ms));
      }
      return;
    }

    const data: AnalysisStartResult = await res.json();
    const jobID = data.job_id;

    const evtSource = new EventSource(`${server}/status/${jobID}`);
    console.log("SSE connection opened");

    evtSource.onopen = () => {
      console.log("SSE OPEN");
    };

    evtSource.addEventListener("status", (event) => {
      const data_status = JSON.parse(event.data);
      const statusUpdate: StausUpdate = {
        job_id: data_status.job_id,
        status: data_status.status,
      };

      console.log("\n Status Update:");
      console.log(grayColor("Job id:"), chalk.yellowBright(statusUpdate.job_id));
      console.log(grayColor("Status:"), chalk.greenBright(statusUpdate.status.status));
    });

    await new Promise<void>((resolve, reject) => {
      evtSource.addEventListener("completed", (event) => {
        const data_complete = JSON.parse(event.data);
        const analysisCompleted: AnalysisCompleted = {
          job_id: data_complete.job_id,
          status: data_complete.status,
          result: data_complete.result,
        };
        console.log("\n Analysis results:");
        console.log(grayColor("Package:"), chalk.yellowBright(analysisCompleted.result.package));
        console.log(grayColor("Version:"), chalk.yellowBright(analysisCompleted.result.version));
        console.log(
          grayColor("Status:"),
          chalk.greenBright(analysisCompleted.result.analysis.status)
        );
        console.log(grayColor("Output:"), chalk.white(analysisCompleted.result.analysis.output));
        console.log(
          grayColor("Implementation:"),
          chalk.gray(analysisCompleted.result.analysis.implementation)
        );
        if (analysisCompleted.result.analysis.metrics.code) {
          console.log(yellowColor(analysisCompleted.result.analysis.metrics.message));
        } else {
          console.log(grayColor("Metrics:"));
          console.log(
            yellowColor("Data Access:"),
            chalk.white(
              JSON.stringify(analysisCompleted.result.analysis.metrics.data_access, null, 2)
            )
          );
          console.log(
            yellowColor("Network:"),
            chalk.white(JSON.stringify(analysisCompleted.result.analysis.metrics.network, null, 2))
          );
          console.log(
            yellowColor("Process:"),
            chalk.white(JSON.stringify(analysisCompleted.result.analysis.metrics.process, null, 2))
          );
          console.log(
            grayColor("Data Quality:"),
            chalk.white(
              JSON.stringify(analysisCompleted.result.analysis.metrics.data_quality, null, 2)
            )
          );
          console.log(grayColor("Created at:"), chalk.gray(analysisCompleted.result.created_at));
          console.log(
            grayColor("Duration (ms):"),
            chalk.gray(analysisCompleted.result.duration_ms)
          );
        }
        evtSource.close();
        resolve();
      });

      evtSource.onerror = (error) => {
        evtSource.close();
        reject(error);
      };
    });
  } catch (error) {
    console.error(
      chalk.red(`Request failed: ${error instanceof Error ? error.message : String(error)}`)
    );

    throw Error;
  }
}

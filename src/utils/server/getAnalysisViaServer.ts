import chalk from "chalk";
import { ndmConfig } from "../config";
import { EventSource } from "eventsource";

interface DataAccess {
  unique_files: number;
  opened_files: number;
  read_files: number;
  written_files: number;
  file_extensions: Record<string, number>;
}

interface Network {
  connect_events: number;
  unique_ips: number;
  unique_ports: number;
  unique_targets: number;
}

interface Process {
  executed_processes: number;
  clone_events: number;
  fork_events: number;
  execve_events: number;
}

interface DataQuality {
  total_events: number;
  dropped_events: number;
  malformed_events: number;
}

interface AnalysisResult {
  package: string;
  version: string;
  cached: boolean;
  analysis: {
    implementation: string;
    status: "success" | "error";
    output: string;
    metrics: {
      data_access: DataAccess;
      network: Network;
      process: Process;
      data_quality: DataQuality;
    };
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
  status: { status: string }; // Data structure probably a bit stupid, could be improved in the future
}

interface AnalysisCompleted {
  job_id: string;
  status: { status: string };
  result: AnalysisResult;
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
      console.log(chalk.bgHex("#424141")("Package:"), chalk.yellowBright(data.package));
      console.log(chalk.bgHex("#424141")("Version:"), chalk.yellowBright(data.version));
      console.log(chalk.bgHex("#424141")("Status:"), chalk.greenBright(data.analysis.status));
      console.log(chalk.bgHex("#424141")("Output:"), chalk.white(data.analysis.output));
      console.log(
        chalk.bgHex("#424141")("Implementation:"),
        chalk.gray(data.analysis.implementation)
      );
      console.log(chalk.bgHex("#424141")("Metrics:"));
      console.log(
        chalk.bgHex("#f1f127")("Data Access:"),
        chalk.white(JSON.stringify(data.analysis.metrics.data_access, null, 2))
      );
      console.log(
        chalk.bgHex("#f1f127")("Network:"),
        chalk.white(JSON.stringify(data.analysis.metrics.network, null, 2))
      );
      console.log(
        chalk.bgHex("#f1f127")("Process:"),
        chalk.white(JSON.stringify(data.analysis.metrics.process, null, 2))
      );
      console.log(
        chalk.bgHex("#424141")("Data Quality:"),
        chalk.white(JSON.stringify(data.analysis.metrics.data_quality, null, 2))
      );
      console.log(chalk.bgHex("#424141")("Created at:"), chalk.gray(data.created_at));
      console.log(chalk.bgHex("#424141")("Duration (ms):"), chalk.gray(data.duration_ms));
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
      console.log(chalk.bgHex("#424141")("Job id:"), chalk.yellowBright(statusUpdate.job_id));
      console.log(chalk.bgHex("#424141")("Status:"), chalk.greenBright(statusUpdate.status.status));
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
        console.log(
          chalk.bgHex("#424141")("Package:"),
          chalk.yellowBright(analysisCompleted.result.package)
        );
        console.log(
          chalk.bgHex("#424141")("Version:"),
          chalk.yellowBright(analysisCompleted.result.version)
        );
        console.log(
          chalk.bgHex("#424141")("Status:"),
          chalk.greenBright(analysisCompleted.result.analysis.status)
        );
        console.log(
          chalk.bgHex("#424141")("Output:"),
          chalk.white(analysisCompleted.result.analysis.output)
        );
        console.log(
          chalk.bgHex("#424141")("Implementation:"),
          chalk.gray(analysisCompleted.result.analysis.implementation)
        );
        console.log(chalk.bgHex("#424141")("Metrics:"));
        console.log(
          chalk.bgHex("#f1f127")("Data Access:"),
          chalk.white(
            JSON.stringify(analysisCompleted.result.analysis.metrics.data_access, null, 2)
          )
        );
        console.log(
          chalk.bgHex("#f1f127")("Network:"),
          chalk.white(JSON.stringify(analysisCompleted.result.analysis.metrics.network, null, 2))
        );
        console.log(
          chalk.bgHex("#f1f127")("Process:"),
          chalk.white(JSON.stringify(analysisCompleted.result.analysis.metrics.process, null, 2))
        );
        console.log(
          chalk.bgHex("#424141")("Data Quality:"),
          chalk.white(
            JSON.stringify(analysisCompleted.result.analysis.metrics.data_quality, null, 2)
          )
        );
        console.log(
          chalk.bgHex("#424141")("Created at:"),
          chalk.gray(analysisCompleted.result.created_at)
        );
        console.log(
          chalk.bgHex("#424141")("Duration (ms):"),
          chalk.gray(analysisCompleted.result.duration_ms)
        );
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

    process.exit(1);
  }
}

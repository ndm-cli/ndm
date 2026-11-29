import chalk from "chalk";
import ora from "ora";
import { ndmConfig } from "../config";

type MonitorResponse = {
  monitor: {
    id: number;
    name: string;
    check_type: string;
    url: string;
  };
  current: {
    is_up: boolean;
    status: string;
    response_time_ms: number;
    status_code: number | null;
    checked_at: string;
  };
  uptime: {
    period_days: number;
    percentage: number;
    days: {
      date: string;
      status: string;
      percentage: number | null;
      checks_total: number;
      checks_up: number;
    }[];
  };
};

export async function getUptime() {
  const server: string | undefined = ndmConfig.get("server");
  const apiKey = ndmConfig.get("apikey") as string;

  if (!server) {
    console.error(chalk.red("No server configured."));
    process.exit(1);
  }

  const server_uptime = server.endsWith("/api/v1") ? server.slice(0, -"/api/v1".length) : server;

  const spinner = ora("Fetching uptime information...").start();
  spinner.color = "green";

  try {
    const headers: HeadersInit = {
      "Content-Type": "application/json",
    };

    if (apiKey !== "") {
      headers["X-API-Key"] = apiKey;
    }
    const res = await fetch(`${server_uptime}/monitoring/api/uptime/`, {
      method: "GET",
      headers,
    });

    if (!res.ok) {
      throw new Error(`${res.status} ${res.statusText}`);
    }

    const data: MonitorResponse[] = await res.json();

    spinner.succeed(chalk.green(`Retrieved uptime information for ${data.length} monitor(s)`));

    console.log("");

    for (const monitor of data) {
      const statusBar = monitor.uptime.days
        .map((day) => {
          switch (day.status) {
            case "up":
              return chalk.green("█");

            case "down":
              return chalk.red("█");

            case "degraded":
              return chalk.yellow("█");

            case "no_data":
              return chalk.gray("█");

            default:
              return chalk.white("█");
          }
        })
        .join("");

      const currentStatus = monitor.current.is_up ? chalk.green("● UP") : chalk.red("● DOWN");

      const uptimeColor =
        monitor.uptime.percentage >= 99.9
          ? chalk.green
          : monitor.uptime.percentage >= 99
            ? chalk.yellow
            : chalk.red;

      console.log(chalk.bold.cyan(`${monitor.monitor.name}`));

      console.log(`${currentStatus} ${chalk.gray(`(${monitor.monitor.check_type})`)}`);

      console.log(
        `${uptimeColor(
          `${monitor.uptime.percentage.toFixed(2)}%`
        )} uptime over the last ${monitor.uptime.period_days} days`
      );

      console.log(`${chalk.blue(`${monitor.current.response_time_ms}ms`)} response time`);

      console.log(statusBar);

      console.log();
    }

    console.log(
      chalk.gray("Legend: ") +
        chalk.green("█ Up ") +
        chalk.red("█ Down ") +
        chalk.yellow("█ Degraded ") +
        chalk.gray("█ No Data")
    );

    console.log();
  } catch (error) {
    spinner.fail(chalk.red("An error occurred!"));

    console.error(
      chalk.red(`Request failed: ${error instanceof Error ? error.message : String(error)}`)
    );

    process.exit(1);
  }
}

import chalk from "chalk";
import ora from "ora";
import { ndmConfig } from "../config";

export async function getUptime() {
  const server: string | undefined = ndmConfig.get("server");
  if (!server) {
    process.exit(1);
  }
  const server_uptime = server.endsWith("/api/v1") ? server.slice(0, -"/api/v1".length) : server;

  const spinner = ora(`Getting the Uptime...`).start();
  spinner.color = "green";

  try {
    const res = await fetch(`${server_uptime}/uptime/`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });
    if (!res.ok) {
      throw new Error(`${res.status} ${res.statusText}`);
    }
  } catch (error) {
    spinner.fail(chalk.red("An error occurred!"));
    console.error(
      chalk.red(`Request failed: ${error instanceof Error ? error.message : String(error)}`)
    );

    process.exit(1);
  }
}

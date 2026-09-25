import chalk from "chalk";
import ora from "ora";
import { ndmConfig } from "../config";

interface HealthResponse {
  status: string;
  service: string;
}

export async function getHealth() {
  const server = ndmConfig.get("server");

  const spinner = ora(`GEtting th Health...`).start();
  spinner.color = "green";

  try {
    const res = await fetch(`${server}/health/`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (!res.ok) {
      console.log(chalk.red("Du bist doff"));
      throw new Error(`${res.status} ${res.statusText}`);
    }

    const rawResponse = await res.clone().text();
    const data: HealthResponse = await res.json();
    console.log(chalk.whiteBright("\nServer Health response:\n"));
    try {
      const green: string = "#04ea68";
      console.log(chalk.hex(green)("Status: "), chalk.yellowBright(data.status));
      console.log(chalk.hex(green)("Service: "), chalk.whiteBright(data.service));

      console.log(chalk.gray("\nRaw server response:"));
      console.log(chalk.gray(rawResponse));
    } catch (error) {
      spinner.fail(chalk.red("An error occurred!"));
      console.error(
        chalk.red(`Request failed: ${error instanceof Error ? error.message : String(error)}`)
      );

      process.exit(1);
    }
  } catch (error) {
    spinner.fail(chalk.red("An error occurred!"));
    console.error(
      chalk.red(`Request failed: ${error instanceof Error ? error.message : String(error)}`)
    );

    process.exit(1);
  }
}

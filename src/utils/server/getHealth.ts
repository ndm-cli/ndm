import chalk from "chalk";
import ora from "ora";
import { ndmConfig } from "../config";

//get health of server
export async function getHealth() {
  const server = ndmConfig.get("server");

  const spinner = ora(`Getting the Health...`).start();
  spinner.color = "green";

  try {
    const headers: HeadersInit = {
      "Content-Type": "application/json",
    };

    const res = await fetch(`${server}/health/`, {
      method: "GET",
      headers,
    });

    if (!res.ok) {
      throw new Error(`${res.status} ${res.statusText}`);
    }

    const data = (await res.json()) as Record<string, string>;

    const green = "#04ea68";
    const red = "#ea0404";
    const orange = "#ea7b04";

    console.log(chalk.whiteBright("\nServer Health response:\n"));

    for (const [key, value] of Object.entries(data)) {
      const normalizedValue = value.toLowerCase();

      // Farbe des Wertes anhand des Status
      let valueColor: (text: string) => string;

      switch (normalizedValue) {
        case "healthy":
          valueColor = chalk.hex(green);
          break;

        case "unhealthy":
          valueColor = chalk.hex(red);
          break;

        default:
          valueColor = chalk.yellowBright;
          break;
      }

      if (key === "service" && value === "ndm-backend") {
        valueColor = chalk.hex(orange);
      }

      const displayName = key.charAt(0).toUpperCase() + key.slice(1);

      console.log(chalk.blueBright(`${displayName}: `), valueColor(value));
    }
    spinner.succeed("Got Health Data");
  } catch (error) {
    spinner.fail(chalk.red("An error occurred!"));
    console.error(
      chalk.red(`Request failed: ${error instanceof Error ? error.message : String(error)}`)
    );

    process.exit(1);
  }
}

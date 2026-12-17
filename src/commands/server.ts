import { Command } from "commander";
import { getHealth } from "../utils/server/getHealth";
import { getUptime } from "../utils/server/getUptime";
import chalk from "chalk";

export const serverStatusCommand = new Command()
  .name("server")
  .description("Get server data about health and uptime")
  .option("--health", "get the health of the server")
  .option("--uptime", "get the uptime of the server")

  .action(async (options) => {
    // Health option:
    if (options.health) {
      await getHealth();
    } else if (options.uptime) {
      await getUptime();
    } else {
      // when no flag was used both are shown
      console.log(
        `You can also use the flag: ${chalk.yellowBright("--health")} or ${chalk.yellowBright("--uptime")} \n`
      );
      await getUptime();
      await getHealth();
    }
    process.exit(0);
  });

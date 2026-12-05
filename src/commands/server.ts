import { Command } from "commander";
import { getHealth } from "../utils/server/getHealth";
import { getUptime } from "../utils/server/getUptime";
import chalk from "chalk";

export const serverStatusCommand = new Command()
  .name("server")
  .description("Get server data.")
  .option("--health", "get the health of the server")
  .option("--uptime", "get the uptime of the server")

  .action(async (options) => {
    // Health option:
    if (options.health) {
      await getHealth();
    } else if (options.uptime) {
      await getUptime();
    } else {
      console.log(chalk.yellowBright("Please use --health or --uptime"));
    }
    process.exit(0);
  });

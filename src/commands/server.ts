import { Command } from "commander";
import { getHealth } from "../utils/server/getHealth";
import { getUptime } from "../utils/server/getUptime";

export const serverStatusCommand = new Command()
  .name("server")
  .description("Get server data.")
  .option("--health", "get the health of the server")
  .option("--uptime", "get the uptime of the server")

  .action(async (options) => {
    // Health option:
    if (options.health) {
      await getHealth();
    }
    if (options.uptime) {
      await getUptime();
    }
    process.exit(0);
  });

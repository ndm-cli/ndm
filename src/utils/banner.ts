import chalk from "chalk";
import figlet from "figlet";

export function printBanner() {
  console.log(
    chalk.cyan(
      figlet.textSync("NDM", {
        horizontalLayout: "full",
      }),
    ),
  );
}

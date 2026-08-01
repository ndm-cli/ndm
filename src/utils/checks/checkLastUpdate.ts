import chalk from "chalk";

export function checkLastUpdate(modified: string) {
  if (!modified) return null;

  const modifiedDate = new Date(modified);
  const ageDays = (Date.now() - modifiedDate.getTime()) / (1000 * 60 * 60 * 24);

  let level = "ok";
  let message = chalk.green(`Last update: ${Math.floor(ageDays)} days ago`);

  if (ageDays < 2) {
    level = "critical";
    message = chalk.redBright(`⚠ Updated less than 2 days ago`);
  } else if (ageDays < 7) {
    level = "warning";
    message = chalk.yellow(`⚠ Updated less than 7 days ago`);
  }

  return { level, message, ageDays };
}

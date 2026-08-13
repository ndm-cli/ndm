import chalk from "chalk";

export function checkRepoAge(created: string) {
  try {
    if (!created) return null;

    const createdDate = new Date(created);
    const ageDays =
      (Date.now() - createdDate.getTime()) / (1000 * 60 * 60 * 24);

    let level = "ok";
    let message = chalk.green(`Repo age: ${Math.floor(ageDays)} days`);

    if (ageDays < 22) {
      level = "warning";
      message = chalk.yellowBright(
        `⚠ Repo is very new (${Math.floor(ageDays)} days)`,
      );
    }

    return { level, message, ageDays };
  } catch (error) {
    return {
      er: true,
      error: error,
    };
  }
}

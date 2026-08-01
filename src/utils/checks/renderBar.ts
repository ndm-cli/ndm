import chalk from "chalk";

export function renderBar(
  score: number,
  color: "green" | "red" | "yellow" = "green"
) {
  const total = 30;
  const filled = Math.round((score / 100) * total);
  const empty = total - filled;

  const bar =
    chalk[color]("█".repeat(filled)) +
    chalk.gray("░".repeat(empty));

  return `${bar} ${score}/100`;
}

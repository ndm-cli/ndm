import chalk from "chalk";

type NamedColor = "green" | "red" | "yellow";
type RGB = `(${number}, ${number}, ${number})`;
type HEX = `#${string}`;

export function renderBar(score: number, color: NamedColor | RGB | HEX = "green") {
  const total = 30;
  const filled = Math.round((score / 100) * total);
  const empty = total - filled;

  const colorFn = resolveColor(color);

  const bar = colorFn("█".repeat(filled)) + chalk.gray("░".repeat(empty));

  return `${bar} ${score}/100`;
}

function resolveColor(color: NamedColor | RGB | HEX) {
  // 1. Named colors
  if (color === "green" || color === "red" || color === "yellow") {
    return chalk[color];
  }

  // 2. HEX (#RRGGBB)
  if (color.startsWith("#")) {
    return chalk.hex(color);
  }

  // 3. RGB (r, g, b)
  if (color.startsWith("(") && color.endsWith(")")) {
    const values = color
      .slice(1, -1)
      .split(",")
      .map((value) => Number(value.trim()));

    if (values.length === 3) {
      const [r, g, b] = values;

      if (r !== undefined && g !== undefined && b !== undefined) {
        return chalk.rgb(r, g, b);
      }
    }
  }

  // 4. Fallback
  return chalk.white;
}

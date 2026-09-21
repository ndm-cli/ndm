import chalk from "chalk";

const COMMON_PACKAGES = [
  "react",
  "react-dom",
  "lodash",
  "express",
  "vue",
  "angular",
  "next",
  "rxjs",
  "typescript",
  "webpack",
  "eslint",
  "jest",
  "tailwindcss",
  "prettier",
  "moment",
  "chalk",
  "commander",
  "axios",
  "redux",
  "vite",
  "babel",
  "ts-node",
];

// --- Levenshtein ---
function levenshtein(a: string, b: string): number {
  const matrix: number[][] = [];

  const alen = a.length;
  const blen = b.length;

  for (let i = 0; i <= alen; i++) {
    matrix[i] = [i];
  }

  for (let j = 0; j <= blen; j++) {
    matrix[0]![j] = j;
  }

  for (let i = 1; i <= alen; i++) {
    for (let j = 1; j <= blen; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;

      matrix[i]![j] = Math.min(
        matrix[i - 1]![j]! + 1,
        matrix[i]![j - 1]! + 1,
        matrix[i - 1]![j - 1]! + cost
      );
    }
  }

  return matrix[alen]![blen]!;
}

function normalizeName(pkg: string): string {
  pkg = pkg.toLowerCase();

  // Remove scope
  if (pkg.startsWith("@")) {
    const unscopedName = pkg.split("/")[1];

    if (unscopedName !== undefined) {
      pkg = unscopedName;
    }
  }

  // Split by hyphens
  const parts = pkg.split("-");
  const firstPart = parts[0];

  // If first part matches a known package, return it
  if (firstPart !== undefined && COMMON_PACKAGES.includes(firstPart)) {
    return firstPart;
  }

  // Otherwise return full name
  return pkg;
}

export function checkTyposquatting(pkg: string, popularityDownloads: number) {
  try {
    const normalized = normalizeName(pkg);

    const suspicious = COMMON_PACKAGES.filter((name) => {
      const dist = levenshtein(name, normalized);
      return dist > 0 && dist <= 2; // allow small typo distance
    });

    if (suspicious.length === 0) {
      return {
        level: "ok",
        er: false,
        message: chalk.green("No typosquatting detected."),
        target: null,
      };
    }

    const target = suspicious[0];

    // --- Popularity-based risk ---
    if (popularityDownloads > 500_000) {
      return {
        level: "ok",
        er: false,
        message: chalk.green(
          `Name is similar to '${target}', but popularity is high (${popularityDownloads.toLocaleString()} downloads).`
        ),
        target,
      };
    }

    if (popularityDownloads > 50_000) {
      return {
        level: "warning",
        er: false,
        message: chalk.yellow(
          `Name is similar to '${target}' — possible typosquatting. Popularity is moderate (${popularityDownloads.toLocaleString()} downloads).`
        ),
        target,
      };
    }

    return {
      level: "critical",
      er: false,
      message: chalk.redBright(
        `Name is similar to '${target}' — HIGH RISK of typosquatting. Very low popularity (${popularityDownloads.toLocaleString()} downloads).`
      ),
      target,
    };
  } catch (error) {
    return {
      er: true,
      error: error,
    };
  }
}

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
];

function levenshtein(a: string, b: string): number {
  const matrix: number[][] = [];

  const alen = a.length;
  const blen = b.length;

  for (let i = 0; i <= alen; i++) {
    matrix[i] = [i];
  }
  for (let j = 0; j <= blen; j++) {
    matrix[0][j] = j;
  }

  for (let i = 1; i <= alen; i++) {
    for (let j = 1; j <= blen; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      matrix[i][j] = Math.min(
        matrix[i - 1][j] + 1,
        matrix[i][j - 1] + 1,
        matrix[i - 1][j - 1] + cost,
      );
    }
  }

  return matrix[alen][blen];
}

export function checkTyposquatting(pkg: string) {
  const suspicious = COMMON_PACKAGES.filter(
    (name) => levenshtein(name, pkg) === 1,
  );

  if (suspicious.length > 0) {
    return {
      level: "warning",
      message: `Package name is very similar to '${suspicious[0]}' — possible typosquatting.`,
    };
  }

  return {
    level: "ok",
    message: "Package name does not look like a typo of a popular library.",
  };
}

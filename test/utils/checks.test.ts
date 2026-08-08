import { describe, expect, it } from "vitest";

import { calcHealthScore } from "../../src/utils/checks/calcHealthScore";
import { calculateRiskScore } from "../../src/utils/checks/calculateRiskScore";
import { checkDependencyRisk } from "../../src/utils/checks/checkDependencyRisk";
import { checkInstallScripts } from "../../src/utils/checks/checkInstallScripts";
import { checkLastUpdate } from "../../src/utils/checks/checkLastUpdate";

describe("calcHealthScore", () => {
  it("returns 0 when no checks are provided", () => {
    expect(calcHealthScore({})).toBe(0);
  });

  it("calculates a healthy package score", () => {
    const checks = {
      security: { level: "ok" },
      popularity: { level: "excellent" },
      maintenance: { level: "ok" },
      community: { level: "ok" },
      typosquatting: { level: "ok" },
      installScripts: { level: "ok" },
      dependencyRisk: { level: "ok" },
      packageSize: { level: "ok" },
    };

    // 30 + 25 + 25 + 20 + 5 + 5 + 5 + 5 = 120
    // Score is capped at 100.
    expect(calcHealthScore(checks)).toBe(100);
  });

  it("applies penalties for critical and malicious checks", () => {
    const checks = {
      security: { level: "malicious" },
      maintenance: { level: "critical" },
      typosquatting: { level: "critical" },
      dependencyRisk: { level: "critical" },
      packageSize: { level: "critical" },
    };

    expect(calcHealthScore(checks)).toBe(0);
  });

  it("handles warning levels", () => {
    const checks = {
      popularity: { level: "warning" },
      maintenance: { level: "warning" },
      community: { level: "warning" },
      typosquatting: { level: "warning" },
      installScripts: { level: "warning" },
      dependencyRisk: { level: "warning" },
      packageSize: { level: "warning" },
    };

    // 5 + 10 + 8 - 10 - 10 - 5 - 5 = -7
    // Score is clamped to 0.
    expect(calcHealthScore(checks)).toBe(0);
  });

  it("never returns a score below 0", () => {
    const checks = {
      security: { level: "malicious" },
      maintenance: { level: "critical" },
      typosquatting: { level: "critical" },
    };

    expect(calcHealthScore(checks)).toBe(0);
  });

  it("never returns a score above 100", () => {
    const checks = {
      security: { level: "ok" },
      popularity: { level: "excellent" },
      maintenance: { level: "ok" },
      community: { level: "ok" },
      typosquatting: { level: "ok" },
      installScripts: { level: "ok" },
      dependencyRisk: { level: "ok" },
      packageSize: { level: "ok" },
    };

    expect(calcHealthScore(checks)).toBeLessThanOrEqual(100);
  });
});

describe("calculateRiskScore", () => {
  it("returns 0 for an empty array", () => {
    expect(calculateRiskScore([])).toBe(0);
  });

  it("adds risk for missing data", () => {
    expect(calculateRiskScore([null])).toBe(15);
  });

  it("adds 35 points for a critical check", () => {
    expect(calculateRiskScore([{ level: "critical" }])).toBe(35);
  });

  it("adds 20 points for a warning check", () => {
    expect(calculateRiskScore([{ level: "warning" }])).toBe(20);
  });

  it("adds 60 points for a malicious check", () => {
    expect(calculateRiskScore([{ level: "malicious" }])).toBe(60);
  });

  it("adds additional risk for many dependencies", () => {
    expect(calculateRiskScore([{ total: 100 }])).toBe(20);
  });

  it("adds 10 points for more than 40 dependencies", () => {
    expect(calculateRiskScore([{ total: 50 }])).toBe(10);
  });

  it("does not add dependency risk at exactly 40 dependencies", () => {
    expect(calculateRiskScore([{ total: 40 }])).toBe(0);
  });

  it("adds additional risk for a large package", () => {
    expect(calculateRiskScore([{ size: 20_000_000 }])).toBe(20);
  });

  it("adds 10 points for packages larger than 5 MB", () => {
    expect(calculateRiskScore([{ size: 6_000_000 }])).toBe(10);
  });

  it("combines multiple risk factors", () => {
    const check = {
      level: "critical",
      total: 100,
      size: 20_000_000,
    };

    // 35 critical + 20 dependencies + 20 size = 75
    expect(calculateRiskScore([check])).toBe(75);
  });

  it("never returns more than 100", () => {
    const checks = [
      {
        level: "malicious",
        total: 100,
        target: true,
        size: 20_000_000,
      },
      null,
    ];

    expect(calculateRiskScore(checks)).toBe(100);
  });
});

describe("checkDependencyRisk", () => {
  it("returns ok when there are no dependencies", () => {
    const result = checkDependencyRisk({});

    expect(result.level).toBe("ok");
    expect(result.total).toBe(0);
  });

  it("counts dependencies and devDependencies", () => {
    const result = checkDependencyRisk({
      dependencies: {
        express: "^5.0.0",
        chalk: "^5.0.0",
      },
      devDependencies: {
        typescript: "^7.0.0",
      },
    });

    expect(result.level).toBe("ok");
    expect(result.total).toBe(3);
  });

  it("returns warning for more than 40 dependencies", () => {
    const dependencies = Object.fromEntries(
      Array.from({ length: 41 }, (_, i) => [`package-${i}`, "1.0.0"]),
    );

    const result = checkDependencyRisk({ dependencies });

    expect(result.level).toBe("warning");
    expect(result.total).toBe(41);
  });

  it("returns critical for more than 80 dependencies", () => {
    const dependencies = Object.fromEntries(
      Array.from({ length: 81 }, (_, i) => [`package-${i}`, "1.0.0"]),
    );

    const result = checkDependencyRisk({ dependencies });

    expect(result.level).toBe("critical");
    expect(result.total).toBe(81);
  });

  it("handles missing dependency fields", () => {
    const result = checkDependencyRisk(null);

    expect(result.level).toBe("ok");
    expect(result.total).toBe(0);
  });
});

describe("checkInstallScripts", () => {
  it("returns ok when no scripts exist", () => {
    const result = checkInstallScripts({});

    expect(result.level).toBe("ok");
  });

  it("returns ok when no install-related scripts exist", () => {
    const result = checkInstallScripts({
      scripts: {
        build: "tsc",
        test: "vitest",
      },
    });

    expect(result.level).toBe("ok");
  });

  it("detects install script", () => {
    const result = checkInstallScripts({
      scripts: {
        install: "node install.js",
      },
    });

    expect(result.level).toBe("warning");
  });

  it("detects preinstall script", () => {
    const result = checkInstallScripts({
      scripts: {
        preinstall: "node setup.js",
      },
    });

    expect(result.level).toBe("warning");
  });

  it("detects postinstall script", () => {
    const result = checkInstallScripts({
      scripts: {
        postinstall: "node setup.js",
      },
    });

    expect(result.level).toBe("warning");
  });

  it("detects multiple install-related scripts", () => {
    const result = checkInstallScripts({
      scripts: {
        preinstall: "node pre.js",
        install: "node install.js",
        postinstall: "node post.js",
      },
    });

    expect(result.level).toBe("warning");
    expect(result.message).toContain("preinstall");
    expect(result.message).toContain("install");
    expect(result.message).toContain("postinstall");
  });
});

describe("checkLastUpdate", () => {
  it("returns unknown when no release date is provided", () => {
    const result = checkLastUpdate(undefined);

    expect(result.level).toBe("unknown");
  });

  it("returns warning for a version released less than 2 days ago", () => {
    const date = new Date();
    date.setHours(date.getHours() - 12);

    const result = checkLastUpdate(date.toISOString());

    expect(result.level).toBe("warning");
  });

  it("returns warning for a version released more than 21 days ago", () => {
    const date = new Date();
    date.setDate(date.getDate() - 30);

    const result = checkLastUpdate(date.toISOString());

    expect(result.level).toBe("warning");
  });

  it("returns critical for a version released more than 50 days ago", () => {
    const date = new Date();
    date.setDate(date.getDate() - 60);

    const result = checkLastUpdate(date.toISOString());

    expect(result.level).toBe("critical");
  });

  it("returns ok for a version released between 2 and 21 days ago", () => {
    const date = new Date();
    date.setDate(date.getDate() - 10);

    const result = checkLastUpdate(date.toISOString());

    expect(result.level).toBe("ok");
  });
});

it("adds additional risk when a target is present", () => {
  expect(
    calculateRiskScore([
      {
        level: "critical",
        target: true,
      },
    ]),
  ).toBe(70);
});

import { describe, expect, it, vi, afterEach } from "vitest";

import { checkMaintainerChange } from "../../src/utils/checks/checkMaintainerChange";
import { checkPackageSize } from "../../src/utils/checks/checkPackageSize";
import { checkPopularity } from "../../src/utils/checks/checkPopularity";
import { checkRepoAge } from "../../src/utils/checks/checkRepoAge";
import { checkSnykVulns } from "../../src/utils/checks/checkSnykVulns";

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("checkMaintainerChange", () => {
  it("returns unknown when there is not enough version history", () => {
    const data = {
      versions: {
        "1.0.0": {
          maintainers: ["alice"],
        },
      },
      time: {
        "1.0.0": "2026-01-01T00:00:00.000Z",
      },
    };

    const result = checkMaintainerChange(data, "1.0.0");

    expect(result.level).toBe("unknown");
  });

  it("returns ok when maintainers have not changed", () => {
    const data = {
      versions: {
        "1.0.0": {
          maintainers: ["alice"],
        },
        "1.1.0": {
          maintainers: ["alice"],
        },
      },
      time: {
        "1.0.0": "2026-01-01T00:00:00.000Z",
        "1.1.0": "2026-01-10T00:00:00.000Z",
      },
    };

    const result = checkMaintainerChange(data, "1.1.0");

    expect(result.level).toBe("ok");
  });

  it("returns warning when maintainers changed", () => {
    const data = {
      versions: {
        "1.0.0": {
          maintainers: ["alice"],
        },
        "1.1.0": {
          maintainers: ["bob"],
        },
      },
      time: {
        "1.0.0": "2026-01-01T00:00:00.000Z",
        "1.1.0": "2026-01-10T00:00:00.000Z",
      },
    };

    const result = checkMaintainerChange(data, "1.1.0");

    expect(result.level).toBe("warning");
    expect(result.message).toContain("Maintainers changed");
  });

  it("ignores timestamps for versions that do not exist", () => {
    const data = {
      versions: {
        "1.0.0": {
          maintainers: ["alice"],
        },
        "1.1.0": {
          maintainers: ["alice"],
        },
      },
      time: {
        "1.0.0": "2026-01-01T00:00:00.000Z",
        "1.1.0": "2026-01-10T00:00:00.000Z",
        invalid: "2026-01-05T00:00:00.000Z",
      },
    };

    const result = checkMaintainerChange(data, "1.1.0");

    expect(result.level).toBe("ok");
  });
});

describe("checkPackageSize", () => {
  it("returns warning when size information is missing", () => {
    const result = checkPackageSize({});

    expect(result.level).toBe("warning");
    expect(result.size).toBeNull();
  });

  it("returns warning when package is larger than 5 MB", () => {
    const result = checkPackageSize({
      dist: {
        unpackedSize: 6_000_000,
      },
    });

    expect(result.level).toBe("warning");
    expect(result.size).toBe(6_000_000);
  });

  it("returns critical when package is larger than 10 MB", () => {
    const result = checkPackageSize({
      dist: {
        unpackedSize: 11_000_000,
      },
    });

    expect(result.level).toBe("critical");
    expect(result.size).toBe(11_000_000);
  });

  it("returns ok for a normal package size", () => {
    const result = checkPackageSize({
      dist: {
        unpackedSize: 2_000_000,
      },
    });

    expect(result.level).toBe("ok");
    expect(result.size).toBe(2_000_000);
  });

  it("handles a package with exactly 5 MB", () => {
    const result = checkPackageSize({
      dist: {
        unpackedSize: 5_000_000,
      },
    });

    expect(result.level).toBe("ok");
  });
});

describe("checkPopularity", () => {
  it("returns unknown when the API request fails", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
      }),
    );

    const result = await checkPopularity("example-package");

    expect(result.level).toBe("unknown");
    expect(result.downloads).toBe(0);
  });

  it("returns unknown when fetch throws an error", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockRejectedValue(new Error("Network error")),
    );

    const result = await checkPopularity("example-package");

    expect(result.level).toBe("unknown");
    expect(result.downloads).toBe(0);
  });

  it("returns warning for low popularity", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          downloads: 5_000,
        }),
      }),
    );

    const result = await checkPopularity("example-package");

    expect(result.level).toBe("warning");
    expect(result.downloads).toBe(5_000);
  });

  it("returns good for popular packages", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          downloads: 1_000_000,
        }),
      }),
    );

    const result = await checkPopularity("example-package");

    expect(result.level).toBe("good");
    expect(result.downloads).toBe(1_000_000);
  });

  it("returns excellent for extremely popular packages", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          downloads: 6_000_000,
        }),
      }),
    );

    const result = await checkPopularity("example-package");

    expect(result.level).toBe("excellent");
    expect(result.downloads).toBe(6_000_000);
  });
});

describe("checkRepoAge", () => {
  it("returns null when no creation date is provided", () => {
    expect(checkRepoAge("")).toBeNull();
  });

  it("returns warning for a repository younger than 22 days", () => {
    const date = new Date();
    date.setDate(date.getDate() - 20);

    const result = checkRepoAge(date.toISOString());

    expect(result).not.toBeNull();
    expect(result?.level).toBe("warning");
  });

  it("returns critical for a repository younger than 10 days", () => {
    const date = new Date();
    date.setDate(date.getDate() - 9);

    const result = checkRepoAge(date.toISOString());

    expect(result).not.toBeNull();
    expect(result?.level).toBe("critical");
  });

  it("returns ok for an older repository", () => {
    const date = new Date();
    date.setDate(date.getDate() - 100);

    const result = checkRepoAge(date.toISOString());

    expect(result).not.toBeNull();
    expect(result?.level).toBe("ok");
  });

  it("calculates repository age in days", () => {
    const date = new Date();
    date.setDate(date.getDate() - 30);

    const result = checkRepoAge(date.toISOString());

    expect(result).not.toBeNull();
    expect(result?.ageDays).toBeGreaterThanOrEqual(29);
    expect(result?.ageDays).toBeLessThanOrEqual(31);
  });
});

describe("checkSnykVulns", () => {
  it("returns unknown when Snyk returns an error", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
      }),
    );

    const result = await checkSnykVulns("example-package");

    expect(result.level).toBe("unknown");
    expect(result.vulns).toEqual([]);
    expect(result.snykScore).toBeNull();
  });

  it("detects a malicious package", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        text: async () => "This package is marked as Malicious Package",
      }),
    );

    const result = await checkSnykVulns("example-package");

    expect(result.level).toBe("malicious");
    expect(result.vulns).toContain("MALICIOUS PACKAGE");
    expect(result.snykScore).toBe(0);
  });

  it("returns ok when no vulnerabilities are found", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        text: async () => "No vulnerabilities found",
      }),
    );

    const result = await checkSnykVulns("example-package");

    expect(result.level).toBe("ok");
    expect(result.vulns).toEqual([]);
  });

  it("detects vulnerabilities", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        text: async () =>
          '<a href="/vuln/npm/test-vulnerability">Test Vulnerability</a>',
      }),
    );

    const result = await checkSnykVulns("example-package");

    expect(result.level).toBe("critical");
    expect(result.vulns).toContain("Test Vulnerability");
  });
});

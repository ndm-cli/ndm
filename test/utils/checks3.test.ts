import { afterEach, describe, expect, it, vi } from "vitest";

import { checkTyposquatting } from "../../src/utils/checks/checkTyposquatting";
import { checkVersionVulns } from "../../src/utils/checks/checkVersionVulns";
import { renderBar } from "../../src/utils/checks/renderBar";

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("checkTyposquatting", () => {
  it("returns ok for a package with no suspicious similarity", () => {
    const result = checkTyposquatting("my-awesome-package", 100);

    expect(result.level).toBe("ok");
    expect(result.target).toBeNull();
  });

  it("detects a package name similar to a common package", () => {
    const result = checkTyposquatting("reactt", 1_000);

    expect(result.level).toBe("critical");
    expect(result.target).toBe("react");
  });

  it("returns critical for a suspicious package with low popularity", () => {
    const result = checkTyposquatting("lodas", 10_000);

    expect(result.level).toBe("critical");
    expect(result.target).toBe("lodash");
  });

  it("returns warning for a suspicious package with moderate popularity", () => {
    const result = checkTyposquatting("lodas", 100_000);

    expect(result.level).toBe("warning");
    expect(result.target).toBe("lodash");
  });

  it("returns ok for a suspicious package with high popularity", () => {
    const result = checkTyposquatting("lodas", 1_000_000);

    expect(result.level).toBe("ok");
    expect(result.target).toBe("lodash");
  });

  it("handles scoped packages", () => {
    const result = checkTyposquatting("@test/reactt", 1_000);

    expect(result.level).toBe("critical");
    expect(result.target).toBe("react");
  });

  it("normalizes package names with hyphens", () => {
    const result = checkTyposquatting("react-extra", 1_000);

    /*
     * normalizeName("react-extra")
     * -> "react"
     *
     * Because the normalized name is exactly "react",
     * there should be no typosquatting match.
     */
    expect(result.level).toBe("ok");
    expect(result.target).toBeNull();
  });
});

describe("checkVersionVulns", () => {
  it("returns unknown when the npm registry request fails", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
      }),
    );

    const result = await checkVersionVulns("example-package", "1.0.0");

    expect(result.level).toBe("unknown");
    expect(result.vulns).toEqual([]);
  });

  it("returns unknown when fetch throws an error", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockRejectedValue(new Error("Network error")),
    );

    const result = await checkVersionVulns("example-package", "1.0.0");

    expect(result.level).toBe("unknown");
    expect(result.vulns).toEqual([]);
  });

  it("detects a deprecated version", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          deprecated: "This version is no longer supported",
        }),
      }),
    );

    const result = await checkVersionVulns("example-package", "1.0.0");

    expect(result.level).toBe("critical");
    expect(result.vulns).toEqual([
      {
        id: "deprecated",
        title: "This version is no longer supported",
      },
    ]);
  });

  it("detects vulnerabilities in the response", async () => {
    const vulnerabilities = [
      {
        id: "CVE-2026-1234",
        title: "Example vulnerability",
      },
    ];

    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          vulnerabilities,
        }),
      }),
    );

    const result = await checkVersionVulns("example-package", "1.0.0");

    expect(result.level).toBe("critical");
    expect(result.vulns).toEqual(vulnerabilities);
  });

  it("returns ok when no vulnerabilities are present", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({}),
      }),
    );

    const result = await checkVersionVulns("example-package", "1.0.0");

    expect(result.level).toBe("ok");
    expect(result.vulns).toEqual([]);
  });
});

describe("renderBar", () => {
  it("renders a score of 0", () => {
    const result = renderBar(0);

    expect(result).toContain("0/100");
    expect(result).toContain("░".repeat(30));
  });

  it("renders a score of 100", () => {
    const result = renderBar(100);

    expect(result).toContain("100/100");
    expect(result).toContain("█".repeat(30));
  });

  it("renders a score of 50 with half of the bar filled", () => {
    const result = renderBar(50);

    expect(result).toContain("50/100");
    expect(result).toContain("█".repeat(15));
    expect(result).toContain("░".repeat(15));
  });

  it("rounds fractional scores correctly", () => {
    const result = renderBar(33);

    expect(result).toContain("33/100");
    expect(result).toContain("█".repeat(10));
    expect(result).toContain("░".repeat(20));
  });

  it("supports named colors", () => {
    expect(renderBar(50, "green")).toContain("50/100");
    expect(renderBar(50, "red")).toContain("50/100");
    expect(renderBar(50, "yellow")).toContain("50/100");
  });

  it("supports HEX colors", () => {
    const result = renderBar(50, "#00ff00");

    expect(result).toContain("50/100");
  });

  it("supports RGB colors", () => {
    const result = renderBar(50, "(0, 255, 0)");

    expect(result).toContain("50/100");
  });

  it("falls back to white for an unsupported color value", () => {
    const result = renderBar(50, "purple" as never);

    expect(result).toContain("50/100");
  });

  it("always returns the score in the output", () => {
    expect(renderBar(25)).toContain("25/100");
    expect(renderBar(75)).toContain("75/100");
  });
});

import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";

import { isValidUrl } from "../../src/utils/config";
import { ndmConfig } from "../../src/utils/config";
import { askForPackageName } from "../../src/utils/askForPackageName";
import { askForPackageVersion } from "../../src/utils/askForPackageVersion";
import { analyzePackage } from "../../src/utils/existsPackage";

import { input, select } from "@inquirer/prompts";

vi.mock("@inquirer/prompts", () => ({
  input: vi.fn(),
  select: vi.fn(),
}));

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

beforeEach(() => {
  vi.clearAllMocks();
});

describe("isValidUrl", () => {
  it("returns true for a valid HTTPS URL", () => {
    expect(isValidUrl("https://example.com")).toBe(true);
  });

  it("returns true for a valid HTTP URL", () => {
    expect(isValidUrl("http://example.com")).toBe(true);
  });

  it("returns false for an invalid URL", () => {
    expect(isValidUrl("not-a-url")).toBe(false);
  });

  it("returns false for an empty string", () => {
    expect(isValidUrl("")).toBe(false);
  });

  it("returns false for malformed URLs", () => {
    expect(isValidUrl("https://")).toBe(false);
  });
});

describe("ndmConfig", () => {
  it("has the default NDM server configured", () => {
    expect(ndmConfig.get("server")).toBe("https://ndm-cli.dev/");
  });
});

describe("askForPackageName", () => {
  it("returns a valid package name", async () => {
    vi.mocked(input).mockResolvedValueOnce("react");

    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
      }),
    );

    const result = await askForPackageName("Enter package name:");

    expect(result).toBe("react");
    expect(input).toHaveBeenCalledOnce();
    expect(fetch).toHaveBeenCalledWith(
      "https://registry.npmjs.org/react",
    );
  });

  it("trims whitespace from the package name", async () => {
    vi.mocked(input).mockResolvedValueOnce("  react  ");

    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
      }),
    );

    const result = await askForPackageName("Enter package name:");

    expect(result).toBe("react");
  });

  it("asks again when the package does not exist", async () => {
    vi.mocked(input)
      .mockResolvedValueOnce("does-not-exist")
      .mockResolvedValueOnce("react");

    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValueOnce({
          ok: false,
        })
        .mockResolvedValueOnce({
          ok: true,
        }),
    );

    const result = await askForPackageName("Enter package name:");

    expect(result).toBe("react");
    expect(input).toHaveBeenCalledTimes(2);
    expect(fetch).toHaveBeenCalledTimes(2);
  });
});

describe("askForPackageVersion", () => {
  it("returns the latest version when latest is selected", async () => {
    vi.mocked(select).mockResolvedValueOnce("latest");

    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          "dist-tags": {
            latest: "1.2.3",
          },
        }),
      }),
    );

    const result = await askForPackageVersion("react");

    expect(result).toBe("1.2.3");
    expect(select).toHaveBeenCalledOnce();
    expect(fetch).toHaveBeenCalledWith(
      "https://registry.npmjs.org/react",
    );
  });

  it("asks for a specific version when specific is selected", async () => {
    vi.mocked(select).mockResolvedValueOnce("specific");
    vi.mocked(input).mockResolvedValueOnce("1.2.3");

    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          versions: {
            "1.2.3": {},
          },
        }),
      }),
    );

    const result = await askForPackageVersion("react");

    expect(result).toBe("1.2.3");
    expect(input).toHaveBeenCalledOnce();
  });
});

describe("analyzePackage", () => {
  it("returns null when the package does not exist", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
      }),
    );

    const result = await analyzePackage("does-not-exist");

    expect(result).toBeNull();
  });

  it("returns null when the selected version does not exist", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          "dist-tags": {
            latest: "2.0.0",
          },
          versions: {},
          time: {},
        }),
      }),
    );

    const result = await analyzePackage("example", "1.0.0");

    expect(result).toBeNull();
  });

  it("analyzes a valid package", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          "dist-tags": {
            latest: "2.0.0",
          },
          versions: {
            "2.0.0": {
              maintainers: [
                {
                  name: "alice",
                },
              ],
              description: "Example package",
            },
          },
          time: {
            created: "2020-01-01T00:00:00.000Z",
            "2.0.0": "2026-01-01T00:00:00.000Z",
          },
          maintainers: [
            {
              name: "fallback-maintainer",
            },
          ],
          description: "Fallback description",
        }),
      }),
    );

    const result = await analyzePackage("example");

    expect(result).not.toBeNull();

    expect(result?.name).toBe("example");
    expect(result?.selectedVersion).toBe("2.0.0");
    expect(result?.latestVersion).toBe("2.0.0");
    expect(result?.maintainers).toBe("alice");
    expect(result?.description).toBe("Example package");
    expect(result?.created).toBe("2020-01-01T00:00:00.000Z");
    expect(result?.modified).toBe("2026-01-01T00:00:00.000Z");
  });

  it("uses the specified version instead of the latest version", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          "dist-tags": {
            latest: "2.0.0",
          },
          versions: {
            "1.0.0": {
              maintainers: [
                {
                  name: "alice",
                },
              ],
              description: "Old version",
            },
            "2.0.0": {
              maintainers: [
                {
                  name: "bob",
                },
              ],
              description: "Latest version",
            },
          },
          time: {
            created: "2020-01-01T00:00:00.000Z",
            "1.0.0": "2025-01-01T00:00:00.000Z",
            "2.0.0": "2026-01-01T00:00:00.000Z",
          },
        }),
      }),
    );

    const result = await analyzePackage("example", "1.0.0");

    expect(result).not.toBeNull();
    expect(result?.selectedVersion).toBe("1.0.0");
    expect(result?.latestVersion).toBe("2.0.0");
    expect(result?.maintainers).toBe("alice");
    expect(result?.description).toBe("Old version");
  });

  it("falls back to package-level maintainers and description", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          "dist-tags": {
            latest: "1.0.0",
          },
          versions: {
            "1.0.0": {},
          },
          time: {
            created: "2020-01-01T00:00:00.000Z",
            "1.0.0": "2026-01-01T00:00:00.000Z",
          },
          maintainers: [
            {
              name: "package-maintainer",
            },
          ],
          description: "Package description",
        }),
      }),
    );

    const result = await analyzePackage("example");

    expect(result?.maintainers).toBe("package-maintainer");
    expect(result?.description).toBe("Package description");
  });

  it("returns null when fetching package information throws", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockRejectedValue(new Error("Network error")),
    );

    const result = await analyzePackage("example");

    expect(result).toBeNull();
  });
});

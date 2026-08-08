import { describe, expect, it, vi } from "vitest";
import { printBanner } from "../../src/utils/banner";

describe("printBanner", () => {
  it("prints the NDM banner", () => {
    const consoleSpy = vi
      .spyOn(console, "log")
      .mockImplementation(() => {});

    printBanner();

    expect(consoleSpy).toHaveBeenCalledOnce();

    const output = consoleSpy.mock.calls[0][0];

    expect(typeof output).toBe("string");
    expect(output.length).toBeGreaterThan(0);

    consoleSpy.mockRestore();
  });
});

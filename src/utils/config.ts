import Configstore from "configstore";

export const ndmConfig = new Configstore("ndm-cli", {
  server: "https://ndm-cli.dev/"
});

export function isValidUrl(value: string): boolean {
  try {
    new URL(value);
    return true;
  } catch {
    return false;
  }
}

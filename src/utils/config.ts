import Configstore from "configstore";

export const ndmConfig = new Configstore("ndm-cli", {
  server: "https://ndm-cli.dev/",   // TODO: Change to the real one when it is out
});

//important to check if the Input is a URL
export function isValidUrl(value: string): boolean {
  try {
    new URL(value);
    return true;
  } catch {
    return false;
  }
}

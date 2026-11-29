import Configstore from "configstore";

export const ndmConfig = new Configstore("ndm-cli", {
  server: "https://api.ndm-cli.dev/api/v1", // TODO: Change to the real one when it is out
  apikey: "", //an API-Key, when the server is using one
});

//important to check if the Input is a URL
export function isValidUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return Boolean(url);
  } catch {
    return false;
  }
}

import Conf from "conf";

export interface NDMConfig {
  [key: string]: any;   // dynamische Keys erlaubt
}

export const ndmConfig = new Conf<NDMConfig>({
  projectName: "ndm-cli",
  defaults: {
    server: "https://NDMSERVER.de/"
  }
});

export function isValidUrl(value: string): boolean {
  try {
    new URL(value);
    return true;
  } catch {
    return false;
  }
}

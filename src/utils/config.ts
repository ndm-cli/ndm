import Conf from "conf";

export interface NDMConfig {
  [key: string]: any;   // dynamische Keys erlaubt
}

export const ndmConfig = new Conf<NDMConfig>({
  projectName: "ndm-cli",
  defaults: {
    server: "NDMSERVER"
  }
});

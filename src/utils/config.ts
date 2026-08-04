import Conf from "conf";

export const ndmConfig = new Conf({
  projectName: "ndm-cli",
  defaults: {
    server: "NDMSERVER"
  }
});

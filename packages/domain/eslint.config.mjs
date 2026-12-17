import { createPackageEslintConfig } from "../../eslint.base.mjs";

export default createPackageEslintConfig({
  react: false,
  allowServerConfig: false,
});

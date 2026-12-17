import nextCoreWebVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";
import { nextAppSharedConfig } from "../../eslint.base.mjs";

const eslintConfig = [
  ...nextCoreWebVitals,
  ...nextTypescript,
  ...nextAppSharedConfig,
];

export default eslintConfig;

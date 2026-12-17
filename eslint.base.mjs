import js from "@eslint/js";
import eslintConfigPrettier from "eslint-config-prettier";
import jsxA11y from "eslint-plugin-jsx-a11y";
import reactHooks from "eslint-plugin-react-hooks";
import globals from "globals";
import tseslint from "typescript-eslint";

/**
 * Shared ESLint rule overrides applied to both Next.js apps and workspace libraries.
 * Avoids expensive project-wide type-aware linting on every editor save.
 */
export const sharedQualityRules = {
  "no-console": ["warn", { allow: ["warn", "error"] }],
  "no-debugger": "error",
  "@typescript-eslint/no-unused-vars": [
    "error",
    {
      argsIgnorePattern: "^_",
      varsIgnorePattern: "^_",
      caughtErrorsIgnorePattern: "^_",
    },
  ],
  "@typescript-eslint/no-explicit-any": "error",
  "@typescript-eslint/consistent-type-imports": [
    "warn",
    { prefer: "type-imports", fixStyle: "inline-type-imports" },
  ],
  "react-hooks/rules-of-hooks": "error",
  "react-hooks/exhaustive-deps": "warn",
  "no-restricted-imports": [
    "error",
    {
      paths: [
        {
          name: "@okmart/config/server",
          message:
            "Import @okmart/config/server only in server-only modules, never in shared UI or client code.",
        },
      ],
    },
  ],
};

/**
 * Shared flat config slice for Next.js applications (plugins are already
 * registered by eslint-config-next/core-web-vitals and eslint-config-next/typescript).
 */
export const nextAppSharedConfig = [
  {
    rules: {
      ...sharedQualityRules,
      "no-restricted-imports": "off",
    },
  },
  eslintConfigPrettier,
];

/**
 * Shared flat config for TypeScript and React workspace libraries (packages/*).
 */
export function createPackageEslintConfig({
  react = false,
  allowServerConfig = false,
} = {}) {
  const configs = [
    {
      ignores: ["dist/**", "build/**", "coverage/**", "node_modules/**"],
    },
    js.configs.recommended,
    ...tseslint.configs.recommended,
    {
      languageOptions: {
        globals: {
          ...globals.node,
          ...(react ? globals.browser : {}),
        },
      },
      plugins: {
        ...(react ? { "react-hooks": reactHooks } : {}),
        ...(react ? { "jsx-a11y": jsxA11y } : {}),
      },
      rules: {
        ...(react ? jsxA11y.flatConfigs.recommended.rules : {}),
        ...sharedQualityRules,
        ...(!react
          ? {
              "react-hooks/rules-of-hooks": "off",
              "react-hooks/exhaustive-deps": "off",
            }
          : {}),
        ...(allowServerConfig ? { "no-restricted-imports": "off" } : {}),
      },
    },
    eslintConfigPrettier,
  ];

  return configs;
}

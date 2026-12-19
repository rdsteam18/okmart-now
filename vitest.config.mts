import path from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      "@okmart/db/server": path.resolve(
        import.meta.dirname,
        "packages/db/src/server.ts",
      ),
      "@okmart/domain": path.resolve(
        import.meta.dirname,
        "packages/domain/src",
      ),
      "@okmart/ui": path.resolve(import.meta.dirname, "packages/ui/src"),
      "@okmart/config": path.resolve(
        import.meta.dirname,
        "packages/config/src",
      ),
      "server-only": path.resolve(
        import.meta.dirname,
        "tests/unit/mocks/server-only.ts",
      ),
    },
  },
  test: {
    environment: "node",
    include: ["tests/unit/**/*.test.ts"],
    coverage: {
      provider: "v8",
      reporter: ["text", "json-summary", "html"],
      reportsDirectory: "coverage",
      include: [
        "packages/ui/src/lib/utils.ts",
        "packages/ui/src/theme/defaults.ts",
        "packages/ui/src/theme/schema.ts",
        "packages/config/src/**/*.ts",
      ],
      exclude: ["**/*.d.ts", "packages/ui/src/theme/index.ts"],
    },
  },
});

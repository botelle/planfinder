import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    // Pure-function and parse-contract unit tests. The Playwright e2e suite is
    // excluded here and run separately via `pnpm e2e`.
    include: ["tests/**/*.test.ts"],
    exclude: ["tests/**/*.spec.ts", "node_modules/**"],
    environment: "node",
  },
});

import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const here = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  // Mirror the tsconfig "@/*" paths so tests import the same way the app does.
  resolve: {
    alias: { "@": here },
  },
  test: {
    // Pure-function and parse-contract unit tests. The Playwright e2e suite is
    // excluded here and run separately via `pnpm e2e`.
    include: ["tests/**/*.test.ts"],
    exclude: ["tests/**/*.spec.ts", "node_modules/**"],
    environment: "node",
  },
});

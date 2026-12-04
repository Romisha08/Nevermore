// Task 4.5s still harness build. Uses the project's Vite; vite.config.ts is not touched.
import { resolve } from "node:path";

import { defineConfig } from "vite";

const ROOT = resolve(import.meta.dirname, "..", "..");
export default defineConfig({
  root: import.meta.dirname,
  base: "./",
  resolve: {
    alias: {
      "@": resolve(ROOT, "src"),
      "@core": resolve(ROOT, "src/core"),
      "@ui": resolve(ROOT, "src/ui"),
      "@realms": resolve(ROOT, "src/realms"),
      "@assets": resolve(ROOT, "src/assets"),
    },
  },
  build: {
    outDir: resolve(import.meta.dirname, "dist"),
    emptyOutDir: true,
    sourcemap: false,
    chunkSizeWarningLimit: 800,
  },
});

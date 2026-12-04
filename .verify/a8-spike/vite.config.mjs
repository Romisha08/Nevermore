// Spec 04 task 4.0 gate spike build (throw-away). Uses the project's Vite; does not touch vite.config.ts.
// npx vite build --config .verify/a8-spike/vite.config.mjs
import { resolve } from "node:path";

import { defineConfig } from "vite";

const ROOT = resolve(import.meta.dirname, "..", "..");
export default defineConfig({
  root: import.meta.dirname,
  base: "./",
  logLevel: "info",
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
    rollupOptions: {
      output: { chunkFileNames: "assets/[name]-[hash].js" },
    },
  },
});

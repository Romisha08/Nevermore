// Crypt environment visual harness build. Uses the project's Vite and plugins; vite.config.ts is not touched.
import { resolve } from "node:path";

import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const ROOT = resolve(import.meta.dirname, "..", "..");
export default defineConfig({
  root: import.meta.dirname,
  base: "./",
  plugins: [react()],
  css: { postcss: ROOT },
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
  },
});

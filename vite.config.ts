import react from "@vitejs/plugin-react";
import { resolve } from "path";
import { defineConfig } from "vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": resolve(__dirname, "src"),
      "@core": resolve(__dirname, "src/core"),
      "@ui": resolve(__dirname, "src/ui"),
      "@realms": resolve(__dirname, "src/realms"),
      "@assets": resolve(__dirname, "src/assets"),
    },
  },
  build: {
    sourcemap: false,
    outDir: "dist",
  },
});

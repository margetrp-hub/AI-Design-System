import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import { fileURLToPath } from "node:url";

export default defineConfig({
  root: "apps/catalog",
  base: process.env.BASE_PATH || "/",
  cacheDir: fileURLToPath(
    new URL("./node_modules/.vite/catalog", import.meta.url),
  ),
  plugins: [vue()],
  resolve: {
    alias: [
      {
        find: /^@ai-design-system\/ui\/(primitives|domain|charts|kinetic|core|ai|effects|studio)$/,
        replacement: fileURLToPath(
          new URL("./packages/ui/src/$1.ts", import.meta.url),
        ),
      },
      {
        find: "@ai-design-system/ui",
        replacement: fileURLToPath(
          new URL("./packages/ui/src/index.ts", import.meta.url),
        ),
      },
    ],
  },
  build: { outDir: "../../dist/catalog", emptyOutDir: true },
  server: { host: "127.0.0.1", port: 4318, strictPort: true },
  preview: { host: "127.0.0.1", port: 4318, strictPort: true },
});

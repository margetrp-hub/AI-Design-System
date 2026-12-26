import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import { fileURLToPath } from "node:url";

export default defineConfig({
  plugins: [vue()],
  build: {
    outDir: fileURLToPath(new URL("./dist", import.meta.url)),
    emptyOutDir: true,
    lib: {
      entry: {
        "design-ui": fileURLToPath(new URL("./src/index.ts", import.meta.url)),
        core: fileURLToPath(new URL("./src/core.ts", import.meta.url)),
        primitives: fileURLToPath(new URL("./src/primitives.ts", import.meta.url)),
        domain: fileURLToPath(new URL("./src/domain.ts", import.meta.url)),
        charts: fileURLToPath(new URL("./src/charts.ts", import.meta.url)),
        kinetic: fileURLToPath(new URL("./src/kinetic.ts", import.meta.url)),
        ai: fileURLToPath(new URL("./src/ai.ts", import.meta.url)),
        effects: fileURLToPath(new URL("./src/effects.ts", import.meta.url)),
        studio: fileURLToPath(new URL("./src/studio.ts", import.meta.url)),
      },
      formats: ["es"],
    },
    rollupOptions: {
      external: [
        "vue",
        "reka-ui",
        /^@ai-design-system\/(tokens|effects|stream|styles)(\/.*)?$/,
      ],
    },
  },
});

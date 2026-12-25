import { cp } from "node:fs/promises";
import { resolve } from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";

/** Levels are plain data in levels/. The dev server serves that folder as is; the build copies it. */
function copyLevels(): Plugin {
  let outDir = "dist";
  return {
    name: "copy-levels",
    apply: "build",
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir);
    },
    async closeBundle() {
      await cp(resolve("levels"), resolve(outDir, "levels"), { recursive: true });
    },
  };
}

export default defineConfig({
  base: "./",
  plugins: [react(), copyLevels()],
  build: { target: "es2022", assetsInlineLimit: 0, modulePreload: { polyfill: false } },
});

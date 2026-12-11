import { builtinModules } from "node:module";
import { copyFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { defineConfig, type Plugin } from "vite";

const outDir = process.env.OUT_DIR ?? "dist";

/** Copy the files Obsidian needs next to main.js. */
function copyPluginAssets(): Plugin {
  return {
    name: "copy-obsidian-assets",
    closeBundle() {
      for (const file of ["manifest.json", "styles.css"]) {
        if (existsSync(file)) copyFileSync(file, resolve(outDir, file));
      }
    },
  };
}

export default defineConfig(({ mode }) => {
  const dev = mode === "development";
  return {
    plugins: [copyPluginAssets()],
    build: {
      outDir,
      emptyOutDir: false,
      sourcemap: dev ? "inline" : false,
      minify: !dev,
      target: "es2020",
      lib: {
        entry: resolve("src/main.ts"),
        formats: ["cjs"],
        fileName: () => "main.js",
      },
      rollupOptions: {
        external: [
          "obsidian",
          "electron",
          /^@codemirror\/.*/,
          /^@lezer\/.*/,
          ...builtinModules,
          ...builtinModules.map((m) => `node:${m}`),
        ],
        output: { exports: "default" },
      },
    },
  };
});

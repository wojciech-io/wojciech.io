// Builds the interactive demos of the /revolution/ preview into public/, before `astro build` copies it.
// One entry per demo (the pages link them by name), shared code in hashed chunks. The output is not committed.
import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"
import tailwind from "@tailwindcss/vite"
import { fileURLToPath } from "node:url"

const path = (p) => fileURLToPath(new URL(p, import.meta.url))

export default defineConfig({
  base: "./",
  publicDir: false,
  plugins: [react(), tailwind()],
  resolve: { alias: { "@": path("./src") } },
  build: {
    outDir: path("../../public/revolution/assets/demos"),
    emptyOutDir: true,
    modulePreload: false,
    rollupOptions: {
      input: Object.fromEntries(["adsai", "lead", "search", "hub", "board", "cohorts"].map((n) => [n, path(`./src/${n}/main.tsx`)])),
      output: { entryFileNames: "[name].js", chunkFileNames: "chunks/[name]-[hash].js" },
    },
  },
})

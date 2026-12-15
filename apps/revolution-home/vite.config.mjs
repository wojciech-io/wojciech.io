// Builds the new Home of the /revolution/ preview (React, the reviewed home-a prototype) into public/, before
// `astro build` copies it. public/revolution/index.html and the other pages carry the prerendered markup
// (scripts/prerender.mjs) and load assets/home/home.js, which takes the page over. The output is not committed.
import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"
import { fileURLToPath } from "node:url"

const path = (p) => fileURLToPath(new URL(p, import.meta.url))

export default defineConfig({
  base: "/revolution/assets/home/",
  publicDir: false,
  // The analytics module reads PUBLIC_POSTHOG_KEY (inlined at build, as in the Astro build). Vite only exposes
  // VITE_* by default and reads .env from this folder, so both are pointed at what the Astro build uses.
  envPrefix: ['VITE_', 'PUBLIC_'],
  envDir: path('../..'),
  plugins: [react()],
  build: {
    outDir: path("../../public/revolution/assets/home"),
    emptyOutDir: true,
    modulePreload: false,
    cssCodeSplit: false,
    // Both CSS minifiers fold `font-stretch: 75%` into the `font` shorthand. Chrome rejects a percentage there and
    // drops the whole declaration, so every condensed heading lost its size and line height.
    cssMinify: false,
    rollupOptions: {
      input: { home: path("./src/main.tsx") },
      output: { entryFileNames: "[name].js", chunkFileNames: "chunks/[name]-[hash].js", assetFileNames: (a) => (a.names?.[0]?.endsWith(".css") ? "home.css" : "[name][extname]") },
    },
  },
})

// Builds the new Home of the /revolution/ preview (React, the reviewed home-a prototype) into public/, before
// `astro build` copies it. public/revolution/index.html and the other pages carry the prerendered markup
// (scripts/prerender.mjs) and load assets/home/home.js, which takes the page over. The output is not committed.
import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"
import { fileURLToPath } from "node:url"
import { createHash } from "node:crypto"
import { existsSync, readFileSync, readdirSync } from "node:fs"

const path = (p) => fileURLToPath(new URL(p, import.meta.url))

// The demos (apps/revolution-demos, built first by `npm run prebuild`) are mounted at run time by pages3.tsx. Their
// entries have plain names, so the bundle asks for each by `?v=<first 10 hex chars of its sha256>`, the same version
// src/lib/previewAssetVersions.ts gives the files a page links. Their chunks have hashed names written into the entry.
const DEMOS = path("../../public/revolution/assets/demos")
const demoVersions = existsSync(DEMOS)
  ? Object.fromEntries(readdirSync(DEMOS).filter((f) => f.endsWith(".js")).map((f) =>
      [f.slice(0, -3), createHash("sha256").update(readFileSync(`${DEMOS}/${f}`)).digest("hex").slice(0, 10)]))
  : {}

export default defineConfig({
  base: "/revolution/assets/home/",
  publicDir: false,
  // The analytics module reads PUBLIC_POSTHOG_KEY (inlined at build, as in the Astro build). Vite only exposes
  // VITE_* by default and reads .env from this folder, so both are pointed at what the Astro build uses.
  envPrefix: ['VITE_', 'PUBLIC_'],
  envDir: path('../..'),
  plugins: [react()],
  define: { __DEMO_VERSIONS__: JSON.stringify(demoVersions) },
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
      output: {
        // What the entry and a lazily loaded chunk both use (React, shared components) goes into a chunk of its own, so no
        // lazy chunk imports the entry: that import would load it a second time under its plain address (see
        // assertEntryNotImported in src/lib/previewAssetVersions.ts).
        codeSplitting: {
          groups: [
            { name: "react", test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/, priority: 2 },
            { name: "shared", minShareCount: 2, priority: 1 },
          ],
        },
        entryFileNames: "[name].js", chunkFileNames: "chunks/[name]-[hash].js", assetFileNames: (a) => (a.names?.[0]?.endsWith(".css") ? "home.css" : "[name][extname]") },
    },
  },
})

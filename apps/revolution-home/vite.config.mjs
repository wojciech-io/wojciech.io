// Builds the new Home of the /revolution/ preview (React, the reviewed home-a prototype) into public/, before
// `astro build` copies it. public/revolution/index.html and the other pages carry the prerendered markup
// (scripts/prerender.mjs) and load assets/home/home.js, which takes the page over. The output is not committed.
import { homeReads } from "./scripts/home-reads.ts"
import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"
import { fileURLToPath } from "node:url"
import { createHash } from "node:crypto"
import { existsSync, readFileSync, readdirSync } from "node:fs"
// esbuild is a devDependency of the repository root (it is also what Vite uses), so it resolves from here.
import { transform } from "esbuild"

const path = (p) => fileURLToPath(new URL(p, import.meta.url))

// The demos (apps/revolution-demos, built first by `npm run prebuild`) are mounted at run time by pages3.tsx. Their
// entries have plain names, so the bundle asks for each by `?v=<first 10 hex chars of its sha256>`, the same version
// src/lib/previewAssetVersions.ts gives the files a page links. Their chunks have hashed names written into the entry.
const DEMOS = path("../../public/revolution/assets/demos")
const demoVersions = existsSync(DEMOS)
  ? Object.fromEntries(readdirSync(DEMOS).filter((f) => f.endsWith(".js")).map((f) =>
      [f.slice(0, -3), createHash("sha256").update(readFileSync(`${DEMOS}/${f}`)).digest("hex").slice(0, 10)]))
  : {}

// Takes the whitespace and the comments out of home.css and changes nothing else: no rule is merged, no value is
// rewritten, which is what broke the font shorthand with the two minifiers Vite ships (see cssMinify below). The
// result has the same rules in the same order, so the page cannot draw differently. generateBundle runs after Vite
// has written the stylesheet, hence `order: "post"`.
const cssWhitespaceOnly = () => ({
  name: "css-whitespace-only",
  apply: "build",
  generateBundle: {
    order: "post",
    async handler(_, bundle) {
      for (const file of Object.values(bundle)) {
        if (file.type !== "asset" || !file.fileName.endsWith(".css")) continue
        const { code } = await transform(String(file.source), { loader: "css", minifyWhitespace: true, charset: "utf8" })
        file.source = code
      }
    },
  },
})

export default defineConfig({
  base: "/revolution/assets/home/",
  publicDir: false,
  // The analytics module reads PUBLIC_POSTHOG_KEY (inlined at build, as in the Astro build). Vite only exposes
  // VITE_* by default and reads .env from this folder, so both are pointed at what the Astro build uses.
  envPrefix: ['VITE_', 'PUBLIC_'],
  envDir: path('../..'),
  plugins: [react(), cssWhitespaceOnly()],
  define: { __HOME_READS__: JSON.stringify(homeReads(path("../.."))), __DEMO_VERSIONS__: JSON.stringify(demoVersions) },
  build: {
    outDir: path("../../public/revolution/assets/home"),
    emptyOutDir: true,
    modulePreload: false,
    cssCodeSplit: false,
    // Both CSS minifiers fold `font-stretch: 75%` into the `font` shorthand. Chrome rejects a percentage there and
    // drops the whole declaration, so every condensed heading lost its size and line height. cssWhitespaceOnly (above)
    // does the part that is safe.
    cssMinify: false,
    rollupOptions: {
      input: { home: path("./src/main.tsx") },
      output: {
        // What the entry and a lazily loaded chunk both use (React, shared components) goes into a chunk of its own, so no
        // lazy chunk imports the entry: that import would load it a second time under its plain address (see
        // assertEntryNotImported in src/lib/previewAssetVersions.ts).
        codeSplitting: {
          groups: [
            // One home for the stylesheets of styles.ts, so that they are written in that order (see the note there).
            { name: "styles", test: /\.css$/, tags: ["$initial"], priority: 3 },
            { name: "react", test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/, priority: 2 },
            // Everything the entry imports, whether or not an inner page uses it too: all of it loads on every page anyway,
            // and in here no page chunk has to import the entry for it. Code that only inner pages share gets its own chunk.
            { name: "shared", test: (id) => !id.endsWith("/src/main.tsx"), tags: ["$initial"], priority: 1 },
          ],
        },
        entryFileNames: "[name].js", chunkFileNames: "chunks/[name]-[hash].js", assetFileNames: (a) => (a.names?.[0]?.endsWith(".css") ? "home.css" : "[name][extname]") },
    },
  },
})

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import postcss from "postcss";
import tailwindcss from "@tailwindcss/postcss";
import * as esbuild from "esbuild";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const outDir = path.join(rootDir, "dist-pages");

fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(path.join(outDir, "icons"), { recursive: true });

// 1. Compile Tailwind CSS v4
const cssSourcePath = path.join(rootDir, "pages-site", "styles.css");
const cssInput = fs.readFileSync(cssSourcePath, "utf8");
const cssResult = await postcss([tailwindcss()]).process(cssInput, {
  from: cssSourcePath,
  to: path.join(outDir, "app.css"),
});
fs.writeFileSync(path.join(outDir, "app.css"), cssResult.css, "utf8");

// 2. Bundle React app with esbuild
await esbuild.build({
  entryPoints: [path.join(rootDir, "pages-site", "main.tsx")],
  outfile: path.join(outDir, "app.js"),
  bundle: true,
  minify: true,
  sourcemap: false,
  format: "iife",
  jsx: "automatic",
  target: ["es2020", "chrome95", "edge95", "safari15"],
  define: {
    "process.env.NODE_ENV": '"production"',
  },
});

// 3. Copy icon + service worker
fs.copyFileSync(
  path.join(rootDir, "public", "icons", "kavora-icon.png"),
  path.join(outDir, "icons", "kavora-icon.png"),
);
fs.copyFileSync(path.join(rootDir, "pages-site", "sw.js"), path.join(outDir, "sw.js"));
fs.writeFileSync(path.join(outDir, ".nojekyll"), "", "utf8");

// 4. Write PWA manifest for GitHub Pages (works from root or /kavoranews/)
const manifest = {
  name: "KavoraNews — Independent Newsroom",
  short_name: "KavoraNews",
  description:
    "Independent reporting from the island to the world. Read the news or manage the newsroom from any device.",
  start_url: "./",
  scope: "./",
  display: "standalone",
  orientation: "portrait-primary",
  background_color: "#f8f4ec",
  theme_color: "#11161f",
  categories: ["news", "magazines", "productivity"],
  icons: [
    {
      src: "./icons/kavora-icon.png",
      sizes: "512x512",
      type: "image/png",
      purpose: "any",
    },
    {
      src: "./icons/kavora-icon.png",
      sizes: "512x512",
      type: "image/png",
      purpose: "maskable",
    },
  ],
  shortcuts: [
    { name: "Dashboard", url: "./#/dashboard" },
    { name: "Install app", url: "./#/install" },
  ],
};
fs.writeFileSync(path.join(outDir, "manifest.webmanifest"), JSON.stringify(manifest, null, 2), "utf8");

// 5. Write index.html
const indexHtml = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="theme-color" content="#11161f" />
    <title>KavoraNews — Independent reporting from the island to the world</title>
    <meta name="description" content="KavoraNews is an independent digital newsroom covering politics, business, technology, sport, culture and climate. Installable on Android and Windows." />
    <meta property="og:title" content="KavoraNews" />
    <meta property="og:description" content="Independent reporting from the island to the world." />
    <meta property="og:type" content="website" />
    <link rel="manifest" href="./manifest.webmanifest" />
    <link rel="icon" type="image/png" href="./icons/kavora-icon.png" />
    <link rel="apple-touch-icon" href="./icons/kavora-icon.png" />
    <link rel="stylesheet" href="./app.css" />
  </head>
  <body class="min-h-screen bg-paper text-ink antialiased">
    <div id="root">
      <div class="grid min-h-screen place-items-center bg-paper px-4 text-center">
        <div>
          <div class="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-ink font-display text-2xl font-semibold text-paper">K</div>
          <p class="mt-3 text-sm font-medium text-ink-soft">Loading KavoraNews…</p>
        </div>
      </div>
    </div>
    <script defer src="./app.js"></script>
  </body>
</html>
`;
fs.writeFileSync(path.join(outDir, "index.html"), indexHtml, "utf8");

// 6. Write 404.html fallback so clean paths like /kavoranews/dashboard redirect into #/dashboard
const fallbackHtml = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>Redirecting · KavoraNews</title>
    <script>
      (function () {
        var path = window.location.pathname || "/";
        var segments = path.split("/").filter(Boolean);
        // Handle both root (/) and repo subpath (/kavoranews/...)
        var rest = segments[0] === "kavoranews" ? segments.slice(1) : segments;
        var base = segments[0] === "kavoranews" ? "/kavoranews/" : "/";
        var target = rest.length ? base + "#/" + rest.join("/") + (window.location.search || "") : base;
        window.location.replace(target);
      })();
    </script>
  </head>
  <body style="background:#f8f4ec;color:#11161f;font-family:system-ui,sans-serif;padding:2rem;">
    Redirecting to KavoraNews…
  </body>
</html>
`;
fs.writeFileSync(path.join(outDir, "404.html"), fallbackHtml, "utf8");

console.log("Built KavoraNews GitHub Pages bundle in dist-pages/:");
for (const entry of fs.readdirSync(outDir)) {
  const stat = fs.statSync(path.join(outDir, entry));
  console.log(` - ${entry} (${stat.isDirectory() ? "dir" : `${Math.round(stat.size / 1024)} KB`})`);
}

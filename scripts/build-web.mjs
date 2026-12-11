// Menyalin berkas web ke www/ untuk Capacitor.
// Bukan bundler: cuma salin. Tapi setiap rujukan diberi penanda versi supaya
// WebView tidak menyajikan berkas lama dari cache setelah aplikasi diperbarui.

import { cp, readFile, writeFile, rm, mkdir, readdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";

const OUT = "www";
const ENTRIES = ["index.html", "src"];

const pkg = JSON.parse(await readFile("package.json", "utf8"));
const build = process.env.BUILD_NUMBER || process.env.GITHUB_RUN_NUMBER || "";
const stamp = build ? `${pkg.version}-${build}` : pkg.version;

await rm(OUT, { recursive: true, force: true });
await mkdir(OUT, { recursive: true });

for (const entry of ENTRIES) {
  if (!existsSync(entry)) {
    console.error(`hilang: ${entry}`);
    process.exit(1);
  }
  await cp(entry, `${OUT}/${entry}`, { recursive: true });
}

// 1. HTML: beri ?v= pada CSS dan skrip masuk.
const htmlPath = path.join(OUT, "index.html");
let html = await readFile(htmlPath, "utf8");
html = html
  .replace('./src/styles/app.css', `./src/styles/app.css?v=${stamp}`)
  .replace('./src/main.js', `./src/main.js?v=${stamp}`);
await writeFile(htmlPath, html);

// 2. JS: beri ?v= pada setiap import relatif, termasuk yang di dalam modul.
const REWRITE = /(from\s+")(\.{1,2}\/[^"]+)(")|(import\(\s*")(\.{1,2}\/[^"]+)(")/g;

async function stampModules(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      await stampModules(full);
      continue;
    }
    if (!entry.name.endsWith(".js")) continue;

    const source = await readFile(full, "utf8");
    const stamped = source.replace(REWRITE, (match, a, specA, b, c, specC, d) => {
      const spec = specA || specC;
      const suffix = spec.includes("?") ? "&" : "?";
      const rewritten = `${spec}${suffix}v=${stamp}`;
      return specA ? `${a}${rewritten}${b}` : `${c}${rewritten}${d}`;
    });
    if (stamped !== source) await writeFile(full, stamped);
  }
}

await stampModules(path.join(OUT, "src"));

console.log(`www/ siap, versi ${stamp}`);

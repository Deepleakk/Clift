// Menyalin berkas web ke www/ untuk Capacitor.
// Bukan bundler: cuma salin, karena UI-nya memang tanpa build step.
import { cp, rm, mkdir } from "node:fs/promises";
import { existsSync } from "node:fs";

const OUT = "www";
const ENTRIES = ["index.html", "src"];

await rm(OUT, { recursive: true, force: true });
await mkdir(OUT, { recursive: true });

for (const entry of ENTRIES) {
  if (!existsSync(entry)) {
    console.error(`hilang: ${entry}`);
    process.exit(1);
  }
  await cp(entry, `${OUT}/${entry}`, { recursive: true });
}

console.log(`www/ siap (${ENTRIES.join(", ")})`);

// Gzip the text assets in the Vite build so nginx can serve them with
// `gzip_static on` without compressing on every request.
import {
  readdirSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import { extname, join } from "node:path";
import { gzipSync } from "node:zlib";

const root = process.argv[2] ?? "dist";
const compressible = new Set([
  ".html",
  ".css",
  ".js",
  ".mjs",
  ".json",
  ".svg",
  ".txt",
  ".xml",
  ".webmanifest",
]);
const minimumBytes = 1024;

let files = 0;
let saved = 0;

function walk(directory) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) {
      walk(path);
      continue;
    }
    if (!entry.isFile() || !compressible.has(extname(entry.name))) {
      continue;
    }
    const source = readFileSync(path);
    if (source.length < minimumBytes) {
      continue;
    }
    const compressed = gzipSync(source, { level: 9 });
    writeFileSync(`${path}.gz`, compressed);
    files += 1;
    saved += source.length - compressed.length;
  }
}

walk(root);
console.log(
  `precompress: wrote ${files} .gz files, saved ${(saved / 1024).toFixed(1)} KiB`,
);

// Builds the responsive WebP set and brand assets from the original uploads.
// Sources live in images/source; only the processed files land in public/images.
import { mkdir, access } from "node:fs/promises";
import { constants } from "node:fs";
import path from "node:path";
import sharp from "sharp";

const root = path.resolve(import.meta.dirname, "..");
const sourceDir = path.join(root, "images", "source");
const outDir = path.join(root, "public", "images");

const PHOTOS = [
  { source: "for_bg.jpeg", name: "for-bg", widths: [480, 768, 1080, 1440] },
  { source: "forbg2.jpeg", name: "forbg2", widths: [480, 768, 1200, 1600] },
  { source: "haldi.jpeg", name: "haldi", widths: [480, 768, 1080] },
  { source: "haldi2.jpeg", name: "haldi2", widths: [480, 768, 1080] },
  { source: "bride.jpeg", name: "bride", widths: [480, 768, 1024] },
  { source: "bride_groom.jpeg", name: "bride-groom", widths: [480, 768, 1226] },
];

async function exists(file) {
  try {
    await access(file, constants.R_OK);
    return true;
  } catch {
    return false;
  }
}

async function writeWebp(input, output, width) {
  const pipeline = sharp(input).rotate().resize({ width, withoutEnlargement: true });
  await pipeline.webp({ quality: 82, effort: 6, smartSubsample: true }).toFile(output);
  const meta = await sharp(output).metadata();
  console.log(`  ${path.basename(output)}  ${meta.width}x${meta.height}  ${Math.round(meta.size / 1024)} KB`);
}

async function main() {
  await mkdir(outDir, { recursive: true });

  for (const photo of PHOTOS) {
    const input = path.join(sourceDir, photo.source);
    if (!(await exists(input))) {
      console.warn(`skip ${photo.source}: not found`);
      continue;
    }
    console.log(photo.name);
    const meta = await sharp(input).metadata();
    for (const width of photo.widths) {
      if (width > meta.width) continue;
      await writeWebp(input, path.join(outDir, `${photo.name}-${width}w.webp`), width);
    }
    await writeWebp(input, path.join(outDir, `${photo.name}.webp`), Math.min(meta.width, 1440));
  }

  const logo = path.join(sourceDir, "logo.png");
  if (await exists(logo)) {
    console.log("logo");
    for (const size of [64, 128, 256]) {
      await sharp(logo)
        .resize(size, size, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
        .png({ compressionLevel: 9 })
        .toFile(path.join(outDir, `logo-${size}.png`));
      console.log(`  logo-${size}.png`);
    }
    await sharp(logo)
      .resize(32, 32, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
      .png()
      .toFile(path.join(root, "public", "favicon-32.png"));
    await sharp(logo)
      .resize(180, 180, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
      .png()
      .toFile(path.join(root, "public", "apple-touch-icon.png"));
    console.log("  favicon-32.png, apple-touch-icon.png");
  }

  const hero = path.join(sourceDir, "for_bg.jpeg");
  if (await exists(hero)) {
    await sharp(hero)
      .rotate()
      .resize(1200, 630, { fit: "cover", position: "attention" })
      .jpeg({ quality: 84, mozjpeg: true })
      .toFile(path.join(root, "public", "og.jpg"));
    console.log("og.jpg");
  }

  console.log("done");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

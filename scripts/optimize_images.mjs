import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const root = process.cwd();

const targets = [
  { dir: "public/Photos", file: "DIL00824.JPG", maxDim: 1600 },
  { dir: "public/Photos", file: "4.JPG", maxDim: 1600 },
  { dir: "public/Photos", file: "20180121_113507.jpg", maxDim: 1600 },
  { dir: "public/Photos", file: "IMG_4061.JPG", maxDim: 1600 },
  { dir: "public/Images", file: "Main.png", maxDim: 1600, isPng: true },
];

async function optimize() {
  console.log("Optimizing images...");
  for (const t of targets) {
    const filePath = path.join(root, t.dir, t.file);
    if (!fs.existsSync(filePath)) {
      console.log(`Skipping missing: ${filePath}`);
      continue;
    }

    const origDir = path.join(root, t.dir, "originals");
    fs.mkdirSync(origDir, { recursive: true });
    const backupPath = path.join(origDir, t.file);
    if (!fs.existsSync(backupPath)) {
      fs.copyFileSync(filePath, backupPath);
      console.log(`Backed up original to ${backupPath}`);
    }

    const beforeSize = fs.statSync(filePath).size;
    const img = sharp(backupPath);
    const meta = await img.metadata();

    let transformer = sharp(backupPath).rotate();
    if ((meta.width && meta.width > t.maxDim) || (meta.height && meta.height > t.maxDim)) {
      transformer = transformer.resize({
        width: meta.width >= meta.height ? t.maxDim : undefined,
        height: meta.height > meta.width ? t.maxDim : undefined,
        withoutEnlargement: true,
      });
    }

    const tempFile = `${filePath}.opt.tmp`;
    if (t.isPng) {
      await transformer.png({ quality: 85, compressionLevel: 8 }).toFile(tempFile);
    } else {
      await transformer.jpeg({ quality: 82, mozjpeg: true }).toFile(tempFile);
    }

    fs.renameSync(tempFile, filePath);
    const afterSize = fs.statSync(filePath).size;
    const saved = ((beforeSize - afterSize) / (1024 * 1024)).toFixed(2);
    console.log(
      `${t.file}: ${(beforeSize / 1024 / 1024).toFixed(2)} MB -> ${(afterSize / 1024).toFixed(0)} KB (saved ${saved} MB)`
    );
  }
}

optimize().catch(console.error);

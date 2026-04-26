// Generates build/icon.png (1024x1024) and build/icon.ico from build/icon.svg.
// Run with: npm run icons
import { promises as fs } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import pngToIco from "png-to-ico";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const buildDir = path.join(root, "build");
const svgPath = path.join(buildDir, "icon.svg");

async function main() {
  const svg = await fs.readFile(svgPath);

  // Master PNG (used by Linux + macOS auto-generation)
  const masterPng = await sharp(svg, { density: 512 })
    .resize(1024, 1024, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toBuffer();
  await fs.writeFile(path.join(buildDir, "icon.png"), masterPng);

  // ICO with multiple sizes for Windows
  const sizes = [16, 24, 32, 48, 64, 128, 256];
  const buffers = await Promise.all(
    sizes.map((s) =>
      sharp(svg, { density: 512 })
        .resize(s, s, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
        .png()
        .toBuffer()
    )
  );
  const ico = await pngToIco(buffers);
  await fs.writeFile(path.join(buildDir, "icon.ico"), ico);

  console.log("✓ Generated build/icon.png and build/icon.ico");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

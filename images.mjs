import sharp from "sharp";
import {
  readFileSync,
  writeFileSync,
  mkdirSync,
  readdirSync,
  existsSync,
} from "node:fs";
import { createHash } from "node:crypto";

const hash = (bytes) =>
  createHash("sha256").update(bytes).digest("hex").slice(0, 12);
const dir = "public/media";
mkdirSync(dir, { recursive: true });
const meta = {};
for (const file of readdirSync("public/img")) {
  if (!/\.(webp|jpg|png)$/.test(file)) continue;
  const src = "/img/" + file;
  const data = readFileSync("public" + src);
  const { width, height } = await sharp(data).metadata();
  const prefix = "/media/" + file.split(".")[0] + "-" + hash(data) + "-";
  const widths = [
    ...new Set(
      [160, 320, 480, 640, 960, Math.min(1280, width)].filter(
        (w) => w <= width,
      ),
    ),
  ];
  meta[src] = { width, height, prefix, widths };
  for (const w of widths) {
    const resized = sharp(data).resize({ width: w });
    for (const ext of ["webp", "avif"]) {
      const target = "public" + prefix + w + "." + ext;
      if (!existsSync(target))
        await resized
          .clone()
          .toFormat(
            ext,
            ext === "avif" ? { quality: 53, effort: 3 } : { quality: 80 },
          )
          .toFile(target);
    }
  }
}
writeFileSync("src/generated.json", JSON.stringify(meta));

import sharp from "sharp";
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
mkdirSync("dist/share", { recursive: true });
writeFileSync(
  "dist/release.json",
  JSON.stringify({ revision: process.env.GITHUB_SHA || "local" }),
);
const portrait = await sharp("public/img/retrato.webp")
  .resize(554)
  .png()
  .toBuffer();
for (const file of readdirSync("dist", { recursive: true }).filter((f) =>
  f.endsWith(".html"),
)) {
  const html = readFileSync("dist/" + file, "utf8");
  const target = new URL(html.match(/property="og:image" content="([^"]+)"/)[1])
    .pathname;
  const title = html.match(
    /<title>(.*?) · José Antonio Pinto Aguilar<\/title>/,
  )[1];
  const words = title.split(" "),
    lines = [""];
  for (const word of words) {
    if (lines.at(-1).length + word.length > 15 && lines.at(-1)) lines.push("");
    lines[lines.length - 1] = (lines.at(-1) + " " + word).trim();
  }
  const font = Math.min(
    83,
    Math.floor(890 / Math.max(...lines.map((l) => l.length))),
  );
  const svg = `<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
 <defs><pattern id="dots" width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="8" cy="8" r="2" fill="#246055"/></pattern></defs>
 <rect width="1200" height="630" fill="#091313"/><circle cx="943" cy="335" r="340" fill="url(#dots)"/><circle cx="938" cy="347" r="242" fill="#63efd1"/>
 <g font-family="DejaVu Sans,Arial,sans-serif" font-weight="bold">
 <text x="66" y="101" fill="#63efd1" font-size="35">Joseph.</text>
 ${lines.map((line, i) => `<text x="66" y="${345 + (i - (lines.length - 1) / 2) * (font + 12)}" font-size="${font}" fill="${i === 0 ? "#f4f7ef" : "#63efd1"}">${line}</text>`).join("")}
 <text x="66" y="561" font-size="24" fill="#bcd4ce">josephantony.dev</text></g></svg>`;
  await sharp(Buffer.from(svg))
    .composite([{ input: portrait, top: 76, left: 646 }])
    .jpeg({ quality: 88 })
    .toFile("dist" + target);
}

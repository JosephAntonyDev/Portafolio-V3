import { readFileSync, readdirSync, existsSync } from "node:fs";
import assert from "node:assert/strict";
const files = readdirSync("dist", { recursive: true }).filter((x) =>
  x.endsWith(".html"),
);
const projects = readdirSync("src/projects").filter((x) => x.endsWith(".json"));
for (const project of projects) {
  const slug = project.slice(0, -5);
  assert.ok(existsSync("dist/proyectos/" + slug + "/index.html"), slug);
}
for (const name of files) {
  const html = readFileSync("dist/" + name, "utf8");
  assert.match(html, /<h1[ >]/, name);
  for (const [, link] of html.matchAll(/(?:href|src)="(\/[^"]*)"/g)) {
    const path = link.split(/[?#]/)[0];
    assert.ok(
      existsSync("dist" + path + (path.endsWith("/") ? "index.html" : "")),
      name + " → " + link,
    );
  }
}
console.log(
  files.length + " páginas verificadas, " + projects.length + " proyectos",
);

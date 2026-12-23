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
  assert.doesNotMatch(html, /<link[^>]*rel="stylesheet"/, name);
  assert.ok(html.includes("--mint:"), name + " sin estilos integrados");
  for (const [, link] of html.matchAll(/(?:href|src)="(\/[^"]*)"/g)) {
    const path = link.split(/[?#]/)[0];
    assert.ok(
      existsSync("dist" + path + (path.endsWith("/") ? "index.html" : "")),
      name + " → " + link,
    );
  }
}
const descriptions = new Set();
for (const file of files) {
  const doc = readFileSync("dist/" + file, "utf8");
  const description = doc.match(
    /<meta name="description" content="([^"]+)"/,
  )?.[1];
  assert.ok(description && !descriptions.has(description), file);
  descriptions.add(description);
  const image = new URL(
    doc.match(/<meta property="og:image" content="([^"]+)"/)[1],
  );
  assert.ok(existsSync("dist" + image.pathname), image.href);
  for (const [, set] of doc.matchAll(/srcset="([^"]+)"/g)) {
    for (const [, src] of set.matchAll(/(\/media\/[^ ]+) \d+w/g))
      assert.ok(existsSync("dist" + src), src);
  }
}
for (const [base, size, count] of [
  ["proyectos", 9, projects.length],
  [
    "certificaciones",
    10,
    JSON.parse(readFileSync("src/certificados.json", "utf8")).length,
  ],
]) {
  const seen = new Set();
  for (let i = 1; i <= Math.ceil(count / size); i++) {
    const url = "/" + base + "/" + (i === 1 ? "" : "pagina/" + i + "/");
    const doc = readFileSync("dist" + url + "index.html", "utf8");
    assert.ok(
      doc.includes(
        'rel="canonical" href="https://josephantony.dev' + url + '"',
      ),
      url,
    );
    const visible = [
      ...doc.matchAll(/<(?:article|a) [^>]*data-item=[^>]*>/g),
    ].filter(([tag]) => !tag.includes(" hidden"));
    assert.equal(visible.length, Math.min(size, count - size * (i - 1)), url);
    visible.forEach(([tag]) => seen.add(tag));
  }
  assert.equal(seen.size, count);
}
console.log(
  files.length + " páginas verificadas, " + projects.length + " proyectos",
);

for (const path of ["proyectos","certificaciones"]) {
  const doc = readFileSync("dist/"+path+"/index.html","utf8");
  assert.match(doc, /<a [^>]*id="prev"[^>]*role="link"[^>]*aria-disabled="true"/);
}

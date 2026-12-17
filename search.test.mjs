import assert from "node:assert/strict";
import { indexEntry, searchQuery } from "./src/search.ts";
import { readFileSync, readdirSync } from "node:fs";
const index = readdirSync("src/projects").map((file) => {
  const p = JSON.parse(readFileSync("src/projects/" + file, "utf8"));
  return indexEntry(
    p.name,
    [
      p.platform,
      ...(p.also ?? []),
      ...p.tech,
      ...(p.stages ?? []).flatMap((s) => s.tech ?? []),
    ],
    p.summary,
  );
});
function matches(q) {
  const score = searchQuery(q);
  return index
    .map((item) => ({ title: item.title, value: score(item)?.score ?? 0 }))
    .filter((x) => x.value)
    .sort((a, b) => b.value - a.value)
    .map((x) => x.title);
}
for (const q of [
  "Yo'dog",
  "yo",
  "Hot yo",
  "yo’dog",
  "HOT YO DOG",
  "hot-yodog",
  "hotyodog",
  "hot dog",
  "yo.dog",
  "hot@yo#dog",
])
  assert.equal(matches(q)[0], "Hot Yo’dog", q);
for (const q of [
  "Trszal",
  "trzaal",
  "trazl",
  "Trazall",
  "#Trazal",
  "C#",
  "c sharp",
  ".NET",
])
  assert.equal(matches(q)[0], "Trazal", q);
for (const q of ["Posu", "posú"]) assert.equal(matches(q)[0], "Posú");
assert.deepEqual(matches("TS"), matches("TypeScript"));
assert.deepEqual(matches("node.js"), matches("nodejs"));
assert.ok(matches("Go docker").includes("GEOVA"));
assert.ok(!matches("go").includes("Lextli"));
assert.deepEqual(matches(".NET"), ["Trazal"]);
assert.deepEqual(matches("C++"), []);
assert.deepEqual(matches("???"), []);
assert.equal(matches(" ").length, index.length);
assert.equal(
  searchQuery("Trszal")(indexEntry("Trazal", [], ""))?.approximate,
  true,
);
assert.ok(
  searchQuery("aws cloud")(
    indexEntry("AWS Academy Cloud Foundations", ["Amazon Web Services"], ""),
  ),
);
console.log("Búsqueda validada con el catálogo real");

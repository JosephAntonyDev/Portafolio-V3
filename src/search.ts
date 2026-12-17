// Keep punctuation meaningful for language names, but ignore typographic variants.
function fold(value: string) {
  return value
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/(^|\s)\.net\b/g, "$1dotnet")
    .replace(/\bc\s*#/g, "csharp")
    .replace(/\bc\s*\+\+/g, "cplusplus")
    .replace(/[’'‘´\x60ʼ]/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}
const compact = (s: string) => s.replaceAll(" ", "");
const aliases = new Map([
  ["net", "dotnet"],
  ["ts", "typescript"],
  ["js", "javascript"],
  ["c sharp", "csharp"],
  ["golang", "go"],
  ["node js", "nodejs"],
  ["next js", "nextjs"],
  ["react js", "react"],
  ["postgres", "postgresql"],
  ["py", "python"],
  ["g rpc", "grpc"],
]);

// Optimal string alignment: neighbouring transpositions also count as one edit.
// Only run this for similarly sized title words, never for full descriptions.
function close(a: string, b: string) {
  const limit = a.length >= 8 ? 2 : 1;
  if (a.length < 4 || Math.abs(a.length - b.length) > limit || b.length < 4)
    return false;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i),
    older = prev;
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    let min = i;
    for (let j = 1; j <= b.length; j++) {
      let cost = Math.min(
        prev[j] + 1,
        row[j - 1] + 1,
        prev[j - 1] + Number(a[i - 1] !== b[j - 1]),
      );
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1])
        cost = Math.min(cost, older[j - 2] + 1);
      row.push(cost);
      min = Math.min(min, cost);
    }
    if (min > limit) return false;
    older = prev;
    prev = row;
  }
  return prev[b.length] <= limit;
}

export function indexEntry(title: string, keywords: string[], info: string) {
  const name = fold(title);
  const terms = keywords.map(fold);
  const tags = new Set(terms.flatMap((t) => [compact(t), ...t.split(" ")]));
  return {
    title,
    key: compact(name),
    words: name.split(" "),
    tags,
    tagList: [...tags],
    info: fold(info).split(" "),
  };
}
type Entry = ReturnType<typeof indexEntry>;

export function searchQuery(text: string) {
  const normalized = fold(text);
  const key = compact(normalized);
  const terms = aliases.has(normalized)
    ? [aliases.get(normalized)!]
    : [...new Set(normalized.split(" ").map((t) => aliases.get(t) ?? t))];
  return (entry: Entry) => {
    if (!text.trim()) return { score: 1, approximate: false };
    if (!key) return null;
    if (entry.key === key) return { score: 1000, approximate: false };
    if (entry.key.startsWith(key)) return { score: 900, approximate: false };
    if (key.length >= 3 && entry.key.includes(key))
      return { score: 850, approximate: false };
    let score = 0,
      approximate = false;
    for (const term of terms) {
      if (entry.words.includes(term)) score += 80;
      else if (term.length === 2 && entry.words.some((w) => w.startsWith(term)))
        score += 75;
      else if (entry.tags.has(term)) score += 70;
      else if (term.length >= 3 && entry.key.includes(term)) score += 60;
      else if (
        term.length >= 3 &&
        entry.tagList.some((t) => t.startsWith(term))
      )
        score += 50;
      else if (term.length >= 3 && entry.info.some((t) => t.startsWith(term)))
        score += 25;
      else if (
        close(term, entry.key) ||
        entry.words.some((w) => close(term, w))
      ) {
        score += 40;
        approximate = true;
      } else return null;
    }
    return { score: score / terms.length, approximate };
  };
}

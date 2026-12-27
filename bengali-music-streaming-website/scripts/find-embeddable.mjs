// Finds embeddable replacement videos for songs whose original upload disallows embedding.
const TARGETS = [
  ["Tahsan bangla song official music video", "tahsan"],
  ["Artcell Oniket Prantor bangla band song", "artcell"],
  ["Nazrul Sangeet Bannya Priyo Jai Jai", "priyo2"],
];

const BAD = [
  "jukebox", "mashup", "nonstop", "non-stop", "playlist", "top 10", "top 20",
  "best of", "all song", "collection", "medley", "compilation", "concert",
  "reaction", "shorts", "status", "ringtone", "karaoke", "tutorial", "dj ",
  "1 hour", "loop", "mix", "cover", "lyrics video", "tribute",
];

function pickJson(html) {
  const start = html.indexOf("ytInitialData");
  if (start < 0) return null;
  const braceStart = html.indexOf("{", start);
  let depth = 0, inString = false, escaped = false;
  for (let i = braceStart; i < html.length; i += 1) {
    const ch = html[i];
    if (inString) {
      if (escaped) escaped = false;
      else if (ch === "\\") escaped = true;
      else if (ch === '"') inString = false;
      continue;
    }
    if (ch === '"') inString = true;
    else if (ch === "{") depth += 1;
    else if (ch === "}") { depth -= 1; if (depth === 0) return JSON.parse(html.slice(braceStart, i + 1)); }
  }
  return null;
}
function collect(node, out) {
  if (!node || typeof node !== "object") return;
  if (Array.isArray(node)) { node.forEach((n) => collect(n, out)); return; }
  if (node.videoRenderer) { out.push(node.videoRenderer); return; }
  Object.values(node).forEach((v) => collect(v, out));
}
function textOf(v) {
  if (!v) return "";
  if (typeof v === "string") return v;
  if (Array.isArray(v)) return v.map(textOf).join("");
  if (v.simpleText) return v.simpleText;
  if (v.runs) return v.runs.map((r) => r.text ?? "").join("");
  return "";
}
function dur(t) {
  const p = t.split(":").map((n) => Number.parseInt(n, 10));
  if (p.some(Number.isNaN)) return 0;
  return p.reduce((a, n) => a * 60 + n, 0);
}
async function search(q) {
  const url = `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}&sp=EgIQAQ%253D%253D`;
  const res = await fetch(url, {
    headers: { "Accept-Language": "en-US,en;q=0.9", "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0 Safari/537.36" },
    signal: AbortSignal.timeout(25000),
  });
  if (!res.ok) throw new Error("status " + res.status);
  const json = pickJson(await res.text());
  const out = [];
  collect(json, out);
  return out.map((r) => ({
    id: r.videoId,
    title: textOf(r.title),
    channel: textOf(r.longBylineText) || textOf(r.ownerText),
    sec: dur(textOf(r.lengthText)),
  }));
}
async function embeddable(id) {
  try {
    const r = await fetch(`https://www.youtube.com/oembed?url=https%3A//www.youtube.com/watch%3Fv%3D${id}&format=json`, { signal: AbortSignal.timeout(12000) });
    return r.status === 200;
  } catch { return false; }
}

const results = {};
for (const [query, key] of TARGETS) {
  let found = null;
  for (const q of [query, `${query} song`, `${query} official`]) {
    let candidates = [];
    try { candidates = await search(q); } catch (e) { console.error(`search err ${q}: ${e.message}`); continue; }
    const usable = candidates.filter((c) => {
      const t = c.title.toLowerCase();
      return c.id?.length === 11 && c.sec >= 80 && c.sec <= 540 && !BAD.some((b) => t.includes(b));
    }).slice(0, 8);
    for (const c of usable) {
      if (await embeddable(c.id)) { found = c; break; }
      await new Promise((r) => setTimeout(r, 100));
    }
    if (found) break;
  }
  results[key] = found;
  console.log(key, "=>", found ? `${found.id} | ${found.sec}s | ${found.title.slice(0, 70)} | ${found.channel}` : "NOT FOUND");
  await new Promise((r) => setTimeout(r, 400));
}

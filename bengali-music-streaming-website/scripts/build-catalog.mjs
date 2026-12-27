// One-off helper: builds a catalog of real Bangla songs by querying YouTube
// search pages and extracting the top video results (title, channel, id, length).
// Output: /tmp/catalog.json
import { writeFile } from "node:fs/promises";

const EXTRA = process.env.EXTRA_QUERIES ? JSON.parse(process.env.EXTRA_QUERIES) : null;
const BASE_QUERIES = [
  ["adhunik", "Habib Wahid bangla song"],
  ["adhunik", "Arijit Singh bangla song"],
  ["adhunik", "Hemanta Mukherjee bangla gaan"],
  ["adhunik", "Manna Dey bangla adhunik gaan"],
  ["adhunik", "Bappa Mazumder song"],
  ["adhunik", "Kishore Kumar bangla song"],
  ["adhunik", "Bangla romantic song 2024"],
  ["adhunik", "Bangla adhunik gaan"],
  ["rabindra", "Rabindra Sangeet Ekla Cholo Re"],
  ["rabindra", "Purano Sei Diner Katha Rabindra Sangeet"],
  ["rabindra", "Amar Hiyar Majhe Rabindra Sangeet"],
  ["rabindra", "Pagla Hawa Rabindra Sangeet"],
  ["rabindra", "Anandaloke Mangalaloke Rabindra Sangeet"],
  ["rabindra", "Rabindra Sangeet popular song"],
  ["nazrul", "Karar Oi Louho Kopat Nazrul Sangeet"],
  ["nazrul", "Mora Jhonjhar Moto Uddam Nazrul Sangeet"],
  ["nazrul", "Nazrul Sangeet song"],
  ["nazrul", "Nazrul geeti famous song"],
  ["folk", "Khanchar Bhitor Achin Pakhi Lalon geeti"],
  ["folk", "Moner Manush Lalon song"],
  ["folk", "Barir Pashe Arshi Nagar bangla folk song"],
  ["folk", "Allah Megh De Pani De bangla folk song"],
  ["folk", "Tomar Ghore Bosot Kore bangla folk song"],
  ["folk", "Bhromor Koio Gia bangla folk song"],
  ["folk", "Bangla baul song"],
  ["band", "LRB Cholo Bodle Jai"],
  ["band", "Ayub Bachchu Ekta Chele"],
  ["band", "Shironamhin Nilanjana"],
  ["band", "Chandrabindoo Bhindeshi Tara"],
  ["band", "Warfaze bangla song"],
  ["band", "Artcell bangla song"],
  ["band", "Bangla rock band song"],
  ["hiphop", "Bangla rap song"],
  ["hiphop", "Bangladeshi hip hop song"],
  ["hiphop", "Bangla hip hop song"],
  ["hiphop", "Deshi rap song bangla"],
  ["pop", "Bangla pop song 2025"],
  ["pop", "Bangla indie song"],
  ["pop", "Bangladeshi pop song hit"],
  ["film", "Bangla movie song hit"],
  ["film", "Bangladeshi cinema song"],
  ["film", "Bangla film song 2024"],
  ["desh", "Amar Sonar Bangla national anthem"],
  ["desh", "Ami Banglay Gaan Gai Pratul Mukhopadhyay"],
  ["desh", "Bangla deshatmobodhok gaan"],
];

const QUERIES = EXTRA ?? BASE_QUERIES;

const BAD_TITLE = [
  "jukebox", "mashup", "nonstop", "non-stop", " mixtape", "playlist",
  "top 10", "top 20", "best of", "all song", "collection", "medley",
  "compilation", "full album", "concert", "reaction", "shorts", "short video",
  "status", "ringtone", "karaoke", "tutorial", "guitar cover", "dj ", "1 hour",
  "loop", "party mix", "audio jukebox", "video jukebox", "songs ||", "all hit",
];

const BAD_CHANNEL = ["shorts", "status", "dj", "remix", "reaction", "lyrical", "karaoke"];

const NOT_ARTIST = /(lyrics?| lyrical|video|song|bangla|bengali|movie|film|cinema|audio|official|music|singer|ft\.?|feat|cover|live|full|hd|4k|new|202\d|records|saregama|svf|ze e|zee|angel|perennial|coke|tips|tseries|t-series|shemaroo|eros|universal|sony|tips|ishtar|cd choice|dhrubo|sangeet|channel|entertainment|present|presented|production|presents)/i;

function pickJson(html) {
  const marker = "ytInitialData";
  const start = html.indexOf(marker);
  if (start < 0) return null;
  const braceStart = html.indexOf("{", start);
  let depth = 0;
  let inString = false;
  let escaped = false;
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
    else if (ch === "}") {
      depth -= 1;
      if (depth === 0) return JSON.parse(html.slice(braceStart, i + 1));
    }
  }
  return null;
}

function collectRenderers(node, out) {
  if (!node || typeof node !== "object") return;
  if (Array.isArray(node)) {
    for (const item of node) collectRenderers(item, out);
    return;
  }
  if (node.videoRenderer) {
    out.push(node.videoRenderer);
    return;
  }
  for (const value of Object.values(node)) collectRenderers(value, out);
}

function textOf(value) {
  if (!value) return "";
  if (typeof value === "string") return value;
  if (Array.isArray(value)) return value.map(textOf).join("");
  if (value.simpleText) return value.simpleText;
  if (value.runs) return value.runs.map((r) => r.text ?? "").join("");
  return "";
}

function parseDuration(text) {
  const parts = text.split(":").map((n) => Number.parseInt(n, 10));
  if (parts.some((n) => Number.isNaN(n))) return 0;
  return parts.reduce((acc, n) => acc * 60 + n, 0);
}

function stripNoise(text) {
  return text
    .replace(/\((?:[^)]*(?:official|lyrical?|video|audio|full|hd|4k|song|bangla|bengali|live|acoustic|unplugged|from|film|movie)[^)]*)\)/gi, " ")
    .replace(/\[[^\]]*\]/g, " ")
    .replace(/\bwith (?:lyrics?|english subtitles?)\b/gi, " ")
    .replace(/\b(?:official|lyrical|lyrics|full)\s+(?:video|song|audio)\b/gi, " ")
    .replace(/\b(?:hd|4k|uhd)\b/gi, " ")
    .replace(/\s{2,}/g, " ")
    .trim();
}

function looksLikeArtist(segment) {
  const s = segment.trim();
  if (s.length < 3 || s.length > 30) return false;
  if (NOT_ARTIST.test(s)) return false;
  const words = s.split(/\s+/);
  if (words.length > 5) return false;
  if (/\d/.test(s)) return false;
  return true;
}

function cleanChannel(raw) {
  let channel = raw
    .replace(/\s*-\s*Topic$/i, "")
    .replace(/\band \d+ more$/i, "")
    .replace(/\b(official|records|music|entertainment|channel|band|vevo|sangeet|audio|studio|media|films?|productions?|label)\b/gi, " ")
    .replace(/[|@]/g, " ")
    .replace(/\s{2,}/g, " ")
    .replace(/^[\s\-–—&]+|[\s\-–—&]+$/g, "")
    .trim();
  if (!channel) channel = raw.trim();
  return channel.length > 26 ? channel.slice(0, 26).trim() : channel;
}

function parse(rawTitle, rawChannel) {
  const cleaned = stripNoise(rawTitle);
  const segments = cleaned
    .split(/\s*[|｜]\s*|\s+—\s+|\s+–\s+|\s+-\s+|\s*»\s*|\s*;\s*/)
    .map((s) => s.trim())
    .filter(Boolean);
  let title = segments[0] ?? cleaned;
  title = title.replace(/^[\s\-–—:]+|[\s\-–—:.]+$/g, "").replace(/\s{2,}/g, " ").trim();
  if (title.length > 46) title = title.slice(0, 46).replace(/\s+\S*$/, "").trim();
  const artistSegment = segments.slice(1).find(looksLikeArtist);
  const artist = artistSegment ?? cleanChannel(rawChannel);
  return { title, artist };
}

async function searchOnce(query) {
  const url = `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}&sp=EgIQAQ%253D%253D`;
  const res = await fetch(url, {
    headers: {
      "Accept-Language": "en-US,en;q=0.9",
      "User-Agent":
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0 Safari/537.36",
    },
    signal: AbortSignal.timeout(25000),
  });
  if (!res.ok) throw new Error(`status ${res.status}`);
  const html = await res.text();
  const json = pickJson(html);
  if (!json) throw new Error("no ytInitialData");
  const renderers = [];
  collectRenderers(json, renderers);
  return renderers;
}

async function search(query) {
  let lastError;
  for (let attempt = 0; attempt < 4; attempt += 1) {
    try {
      return await searchOnce(query);
    } catch (error) {
      lastError = error;
      await new Promise((r) => setTimeout(r, 1200 * (attempt + 1)));
    }
  }
  throw lastError;
}

function acceptable(candidate) {
  const title = candidate.rawTitle.toLowerCase();
  const channel = candidate.rawChannel.toLowerCase();
  if (!candidate.videoId || candidate.videoId.length !== 11) return false;
  if (candidate.duration < 80 || candidate.duration > 9 * 60) return false;
  if (BAD_TITLE.some((bad) => title.includes(bad))) return false;
  if (BAD_CHANNEL.some((bad) => channel.includes(bad))) return false;
  if (candidate.live) return false;
  if (/lyrical\s*$/.test(title)) return false;
  return true;
}

async function main() {
  const songs = [];
  const seen = new Set();
  for (const [genre, query] of QUERIES) {
    let results = [];
    try {
      results = await search(query);
    } catch (error) {
      console.error(`! ${query}: ${error.message}`);
      continue;
    }
    const candidates = results
      .map((r) => ({
        videoId: r.videoId,
        rawTitle: textOf(r.title),
        rawChannel: textOf(r.longBylineText) || textOf(r.ownerText),
        duration: parseDuration(textOf(r.lengthText)),
        live: Boolean(r.badges?.some?.((b) => /live/i.test(textOf(b.metadataBadgeRenderer?.label)))),
      }))
      .filter(acceptable);
    let taken = 0;
    for (const candidate of candidates) {
      if (taken >= 2) break;
      const { title, artist } = parse(candidate.rawTitle, candidate.rawChannel);
      if (!title || title.length < 3) continue;
      const key = title.toLowerCase().slice(0, 16);
      if (seen.has(key)) continue;
      seen.add(key);
      songs.push({
        genre,
        title,
        artist,
        youtubeId: candidate.videoId,
        durationSec: candidate.duration,
        rawTitle: candidate.rawTitle,
        rawChannel: candidate.rawChannel,
        query,
      });
      taken += 1;
    }
    if (taken === 0) console.error(`! no usable result for: ${query}`);
    await new Promise((r) => setTimeout(r, 600));
  }
  await writeFile(process.env.OUT_FILE ?? "/tmp/catalog.json", JSON.stringify(songs, null, 2));
  for (const s of songs) {
    console.log(
      `${s.genre.padEnd(9)} | ${String(s.durationSec).padStart(3)}s | ${s.title}  ~~  ${s.artist} | ${s.youtubeId}`,
    );
  }
  console.log(`\nTOTAL ${songs.length}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});

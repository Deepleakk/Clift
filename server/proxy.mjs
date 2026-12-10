// Server kecil untuk mode browser. Di Capacitor nanti, request keluar langsung
// lewat CapacitorHttp dan file ini tidak dipakai lagi.
import http from "node:http";
import { Innertube } from "youtubei.js";

const PORT = Number(process.env.API_PORT || 5174);

let ytPromise = null;
function client() {
  if (!ytPromise) ytPromise = Innertube.create({ lang: "en", location: "US" });
  return ytPromise;
}

function json(res, status, body) {
  const payload = JSON.stringify(body);
  res.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "access-control-allow-origin": "*",
    "cache-control": "no-store",
  });
  res.end(payload);
}

function seconds(text) {
  if (!text) return 0;
  const parts = String(text).split(":").map(Number);
  if (parts.some(Number.isNaN)) return 0;
  return parts.reduce((acc, n) => acc * 60 + n, 0);
}

// Hasil pencarian YT Music berbentuk daftar section; item lagunya bisa
// bersarang di dalam MusicCardShelf maupun ItemSection.
function flatten(contents, out = []) {
  for (const node of contents ?? []) {
    if (!node || typeof node !== "object") continue;
    if (node.type === "MusicResponsiveListItem") {
      out.push(node);
      continue;
    }
    if (Array.isArray(node.contents)) flatten(node.contents, out);
  }
  return out;
}

function columnText(column) {
  if (!column) return "";
  if (typeof column.text === "string") return column.text;
  if (typeof column.title?.text === "string") return column.title.text;
  if (typeof column.title?.toString === "function") return column.title.toString();
  return "";
}

// Kolom YT Music: [judul, "Artis • Album", "3:34"]. Untuk video biasa kolomnya
// [judul, channel, views]. Jadi dibaca generik, bukan per indeks tetap.
function toTrack(item) {
  const columns = (item.flex_columns ?? []).map(columnText);
  const title = item.title || columns[0] || "";
  const durationFromGetter = item.duration?.text || "";
  const durationText = durationFromGetter || (columns.join(" ").match(/\d+:\d{2}/) || [""])[0];
  const artist =
    item.artists?.map((a) => a.name).filter(Boolean).join(", ") ||
    item.authors?.[0]?.name ||
    "";
  const thumb = item.thumbnail?.contents ?? item.thumbnail;

  return {
    id: item.id,
    title,
    artist,
    album: item.album?.name || "",
    durationSec: seconds(durationText),
    thumbnail: pickThumb(thumb),
  };
}

function pickThumb(thumbs) {
  if (!Array.isArray(thumbs) || thumbs.length === 0) return null;
  return thumbs[thumbs.length - 1]?.url || null;
}

http
  .createServer(async (req, res) => {
    const url = new URL(req.url, `http://127.0.0.1:${PORT}`);

    if (url.pathname === "/health") return json(res, 200, { ok: true });

    if (url.pathname === "/api/search") {
      const query = (url.searchParams.get("q") || "").trim();
      if (!query) return json(res, 400, { error: "parameter q kosong" });

      try {
        const yt = await client();
        const results = await yt.music.search(query, { type: "song" });
        const songs = results.songs?.contents ?? [];
        const tracks = songs
          .filter((song) => song.id)
          .slice(0, 20)
          .map(toTrack);

        return json(res, 200, { query, tracks });
      } catch (error) {
        return json(res, 502, { error: error.message });
      }
    }

    return json(res, 404, { error: "rute tidak ada" });
  })
  .listen(PORT, "127.0.0.1", () => {
    console.log(`api siap di http://127.0.0.1:${PORT}`);
  });

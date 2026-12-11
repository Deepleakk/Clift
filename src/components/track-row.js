import { fmt, setArtClass } from "../dom.js";

// Baris lagu untuk daftar di Beranda. Masih tampilan saja: belum ada tombol
// atau pemutaran, jadi tidak ada kontrol yang bisa ditekan tapi diam.
export function makeTrackRow(track) {
  const row = document.createElement("div");
  row.className = "track-row";
  row.dataset.id = String(track.id);

  const art = document.createElement("span");
  art.className = "art";
  art.setAttribute("aria-hidden", "true");
  setArtClass(art, track.art || "art-1");

  const meta = document.createElement("span");
  meta.className = "track-meta";

  const name = document.createElement("span");
  name.className = "track-name";
  name.textContent = track.title;

  const artist = document.createElement("span");
  artist.className = "track-artist";
  artist.textContent = track.artist || "";

  meta.append(name, artist);

  const dur = document.createElement("span");
  dur.className = "track-duration";
  dur.textContent = fmt(track.durationSec || 0);

  row.append(art, meta, dur);
  return row;
}

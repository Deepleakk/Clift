import { fmt, setArtClass } from "../dom.js";
import { playTrack, state } from "../store.js";

// Satu baris lagu yang dipakai di Home, Search, Library, dan antrean.
export function makeTrackRow(track) {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "track-row";
  btn.dataset.id = String(track.id);
  if (track.id === state.currentTrackId) btn.classList.add("is-playing");

  const art = document.createElement("span");
  art.className = "art";
  art.setAttribute("aria-hidden", "true");
  setArtClass(art, track.art);

  const meta = document.createElement("span");
  meta.className = "track-meta";

  const name = document.createElement("span");
  name.className = "track-name";
  name.textContent = track.title;

  const artist = document.createElement("span");
  artist.className = "track-artist";
  artist.textContent = track.artist;

  meta.append(name, artist);

  const dur = document.createElement("span");
  dur.className = "track-duration";
  dur.textContent = fmt(track.durationSec);

  btn.append(art, meta, dur);
  btn.addEventListener("click", () => playTrack(track.id));
  return btn;
}

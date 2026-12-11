import { $, clear, setArtClass } from "../dom.js";
import { albumById, TRACKS } from "../data/mock.js";
import { playTrack, state } from "../store.js";
import { makeTrackRow } from "../components/track-row.js";

// Detail album. Datanya masih contoh, tapi bentuknya sama dengan yang nanti
// datang dari API, jadi layar ini tidak perlu diubah saat datanya asli.
export function renderAlbum() {
  const album = albumById(state.detailAlbumId);
  if (!album) return;

  $("#detail-title").textContent = album.title;
  $("#detail-meta").textContent = `${album.artist} • ${album.year}`;
  setArtClass($("#detail-art"), album.art);

  const tracks = album.trackIds
    .map((id) => TRACKS.find((track) => track.id === id))
    .filter(Boolean);

  const list = clear($("#detail-tracks"));
  tracks.forEach((track) => list.appendChild(makeTrackRow(track, { queue: tracks })));
}

export function albumQueue() {
  const album = albumById(state.detailAlbumId);
  if (!album) return [];
  return album.trackIds.map((id) => TRACKS.find((track) => track.id === id)).filter(Boolean);
}

export function wireAlbum() {
  const sheet = $("#detail-sheet");
  const closeBtn = $("#close-detail-btn");

  closeBtn.addEventListener("click", () => closeAlbum());
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && sheet.classList.contains("is-open")) closeAlbum();
  });

  $("#detail-play-btn").addEventListener("click", () => {
    const queue = albumQueue();
    if (queue.length) playTrack(queue[0], { queue });
  });
}

export function openAlbum(albumId) {
  const sheet = $("#detail-sheet");
  sheet.classList.add("is-open");
  sheet.setAttribute("aria-hidden", "false");
}

export function closeAlbum() {
  const sheet = $("#detail-sheet");
  sheet.classList.remove("is-open");
  sheet.setAttribute("aria-hidden", "true");
  $("#open-player-btn").focus();
}

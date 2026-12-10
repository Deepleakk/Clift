import { $, fmt, setArtClass } from "../dom.js";
import { TRACKS } from "../data/mock.js";
import { currentTrack, playTrack, seek, state, step } from "../store.js";
import { makeTrackRow } from "../components/track-row.js";

const PLAY_ICON = '<polygon points="6,4 20,12 6,20"></polygon>';
const PAUSE_ICON = '<rect x="5" y="4" width="5" height="16"></rect><rect x="14" y="4" width="5" height="16"></rect>';

export function renderPlayer() {
  const track = currentTrack();

  $("#mini-title").textContent = track.title;
  $("#mini-artist").textContent = track.artist;
  setArtClass($("#mini-art"), track.art);

  $("#full-title").textContent = track.title;
  $("#full-artist").textContent = `${track.artist} - ${track.album}`;
  setArtClass($("#full-art"), track.art);

  const range = $("#progress-range");
  range.max = String(track.durationSec);
  range.value = String(state.progressSec);

  $("#time-elapsed").textContent = fmt(state.progressSec);
  $("#time-total").textContent = fmt(track.durationSec);

  const pct = Math.min(100, Math.round((state.progressSec / track.durationSec) * 100));
  $("#mini-progress-fill").style.width = `${pct}%`;

  const icon = state.isPlaying ? PAUSE_ICON : PLAY_ICON;
  $("#mini-play-icon").innerHTML = icon;
  $("#full-play-icon").innerHTML = icon;

  document.querySelectorAll(".track-row").forEach((row) => {
    row.classList.toggle("is-playing", Number(row.dataset.id) === track.id);
  });
}

export function renderQueue() {
  const box = $("#queue-list");
  box.replaceChildren();
  TRACKS.filter((t) => t.id !== state.currentTrackId).forEach((track) => box.appendChild(makeTrackRow(track)));
}

export function wirePlayer() {
  const sheet = $("#player-sheet");
  const openBtn = $("#open-player-btn");
  const closeBtn = $("#close-player-btn");

  openBtn.addEventListener("click", () => {
    sheet.classList.add("is-open");
    sheet.setAttribute("aria-hidden", "false");
    closeBtn.focus();
  });

  closeBtn.addEventListener("click", () => {
    sheet.classList.remove("is-open");
    sheet.setAttribute("aria-hidden", "true");
    openBtn.focus();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && sheet.classList.contains("is-open")) {
      sheet.classList.remove("is-open");
      sheet.setAttribute("aria-hidden", "true");
      openBtn.focus();
    }
  });

  $("#prev-btn").addEventListener("click", () => step(-1));
  $("#next-btn").addEventListener("click", () => step(1));

  $("#progress-range").addEventListener("input", (event) => {
    seek(Number(event.target.value));
  });
}

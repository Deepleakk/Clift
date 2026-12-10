import { TRACKS } from "./data/mock.js";

export const state = {
  currentTrackId: 0,
  isPlaying: false,
  progressSec: 81,
  activeTab: "home",
  searchQuery: "",
  activeGenre: "Semua",
  libTab: "playlist",
};

const listeners = new Set();
let ticker = null;

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function emit() {
  listeners.forEach((fn) => fn(state));
}

export function update(patch) {
  Object.assign(state, patch);
  emit();
}

export function currentTrack() {
  return TRACKS.find((t) => t.id === state.currentTrackId) || TRACKS[0];
}

export function playTrack(id, resetProgress = true) {
  update({ currentTrackId: id, isPlaying: true, progressSec: resetProgress ? 0 : state.progressSec });
  startTicker();
}

export function togglePlay() {
  update({ isPlaying: !state.isPlaying });
  if (state.isPlaying) startTicker();
  else stopTicker();
}

export function step(delta) {
  const idx = TRACKS.findIndex((t) => t.id === state.currentTrackId);
  const next = (idx + delta + TRACKS.length) % TRACKS.length;
  playTrack(TRACKS[next].id);
}

export function seek(sec) {
  update({ progressSec: sec });
}

function startTicker() {
  stopTicker();
  ticker = setInterval(() => {
    const track = currentTrack();
    if (state.progressSec < track.durationSec) {
      update({ progressSec: state.progressSec + 1 });
    } else {
      step(1);
    }
  }, 1000);
}

function stopTicker() {
  if (ticker) {
    clearInterval(ticker);
    ticker = null;
  }
}

export function stopTicking() {
  stopTicker();
}

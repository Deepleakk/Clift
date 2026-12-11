import { TRACKS } from "./data/mock.js";

export const state = {
  current: TRACKS[0],
  queue: TRACKS.slice(),
  isPlaying: false,
  progressSec: 81,
  activeTab: "home",
  searchQuery: "",
  activeGenre: "Semua",
  libTab: "playlist",
  liveResults: [],
  liveStatus: "idle",
  liveQuery: "",
  detailAlbumId: null,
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
  return state.current;
}

export function playTrack(track, options = {}) {
  const { resetProgress = true, queue } = options;
  update({
    current: track,
    queue: queue ?? state.queue,
    isPlaying: true,
    progressSec: resetProgress ? 0 : state.progressSec,
  });
  startTicker();
}

export function togglePlay() {
  update({ isPlaying: !state.isPlaying });
  if (state.isPlaying) startTicker();
  else stopTicker();
}

export function step(delta) {
  const list = state.queue.length ? state.queue : TRACKS;
  const index = list.findIndex((t) => t.id === state.current.id);
  const next = (index + delta + list.length) % list.length;
  playTrack(list[next], { queue: list });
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

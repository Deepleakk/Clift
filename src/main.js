import { $$, $ } from "./dom.js";
import { searchTracks } from "./api/client.js";
import { state, subscribe, togglePlay, update } from "./store.js";
import { renderHome } from "./screens/home.js";
import { renderSearch } from "./screens/search.js";
import { renderLibrary } from "./screens/library.js";
import { renderPlayer, renderQueue, wirePlayer } from "./screens/player.js";

const SEARCH_DEBOUNCE_MS = 350;
let searchTimer = null;
let requestToken = 0;

// Tab Cari memakai API lokal kalau hidup, dan jatuh ke data contoh kalau tidak.
async function runLiveSearch(query) {
  const token = ++requestToken;
  update({ liveStatus: "loading", liveQuery: query, liveResults: [] });

  try {
    const tracks = await searchTracks(query);
    if (token !== requestToken) return;
    update({ liveStatus: "ok", liveResults: tracks });
  } catch {
    if (token !== requestToken) return;
    update({ liveStatus: "error", liveResults: [] });
  }
}

function onSearchInput(value) {
  update({ searchQuery: value });
  clearTimeout(searchTimer);

  const query = value.trim();
  if (query.length < 2) {
    requestToken += 1;
    update({ liveStatus: "idle", liveQuery: "", liveResults: [] });
    return;
  }

  searchTimer = setTimeout(() => {
    if (state.searchQuery.trim() === query) runLiveSearch(query);
  }, SEARCH_DEBOUNCE_MS);
}

function renderAll() {
  renderHome();
  renderSearch();
  renderLibrary();
  renderQueue();
  renderPlayer();
}

function wireNav() {
  $$(".nav-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.target;
      $$(".nav-btn").forEach((b) => {
        if (b === btn) b.setAttribute("aria-current", "page");
        else b.removeAttribute("aria-current");
      });
      $$(".screen").forEach((screen) => {
        screen.classList.toggle("is-active", screen.id === `screen-${target}`);
      });
      $("#main-scroll").scrollTop = 0;
      update({ activeTab: target });
    });
  });
}

function wireSearchControls() {
  $("#search-input").addEventListener("input", (event) => onSearchInput(event.target.value));

  $$("#genre-chips .chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      $$("#genre-chips .chip").forEach((c) => {
        c.setAttribute("aria-pressed", String(c === chip));
      });
      update({ activeGenre: chip.dataset.genre });
    });
  });

  $$("#lib-tabs .chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      $$("#lib-tabs .chip").forEach((c) => {
        c.setAttribute("aria-pressed", String(c === chip));
      });
      update({ libTab: chip.dataset.lib });
    });
  });
}

function wireTransport() {
  $("#mini-play-btn").addEventListener("click", togglePlay);
  $("#full-play-btn").addEventListener("click", togglePlay);
}

function boot() {
  wireNav();
  wireSearchControls();
  wireTransport();
  wirePlayer();

  let prev = {
    query: state.searchQuery,
    genre: state.activeGenre,
    lib: state.libTab,
    status: state.liveStatus,
    trackId: state.current.id,
  };

  // Tiap detik pemutaran mengubah state; daftar lagu tidak boleh ikut dirender
  // ulang hanya karena progres berjalan.
  subscribe(() => {
    if (prev.query !== state.searchQuery || prev.genre !== state.activeGenre || prev.status !== state.liveStatus) {
      renderSearch();
    }
    if (prev.lib !== state.libTab) renderLibrary();
    if (prev.trackId !== state.current.id) renderQueue();
    renderPlayer();

    prev = {
      query: state.searchQuery,
      genre: state.activeGenre,
      lib: state.libTab,
      status: state.liveStatus,
      trackId: state.current.id,
    };
  });

  renderAll();
}

boot();

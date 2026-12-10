import { $, clear, setArtClass } from "../dom.js";
import { ARTISTS, TRACKS } from "../data/mock.js";
import { state, update } from "../store.js";
import { makeTrackRow } from "../components/track-row.js";

const MIN_QUERY = 2;

export function renderSearch() {
  const results = clear($("#search-results"));
  const query = state.searchQuery.trim();
  const useLive = query.length >= MIN_QUERY && state.liveQuery === query;

  // Label jujur: hasil asli jangan ditandai "Data Contoh".
  const tag = $("#search-source-tag");
  if (tag) tag.textContent = useLive && state.liveStatus === "ok" ? "Hasil YouTube" : "Data Contoh";

  if (useLive && state.liveStatus === "loading") return results.appendChild(note("Mencari di YouTube Music..."));

  if (useLive && state.liveStatus === "error") {
    results.appendChild(note("API lokal tidak menjawab. Jalankan `npm run api` di terminal lain."));
    return results.appendChild(mockSection(query));
  }

  if (useLive && state.liveStatus === "ok") {
    if (state.liveResults.length === 0) return results.appendChild(emptyState(query));
    const list = document.createElement("div");
    list.className = "track-list";
    const queue = state.liveResults;
    state.liveResults.forEach((track) => list.appendChild(makeTrackRow(track, { queue })));
    results.appendChild(section("Hasil YouTube Music", list));
    return;
  }

  results.appendChild(mockSection(query));
}

function mockSection(query) {
  const q = query.toLowerCase();
  const tracks = TRACKS.filter((t) => {
    const genreOk = state.activeGenre === "Semua" || t.genre === state.activeGenre;
    const queryOk =
      !q ||
      t.title.toLowerCase().includes(q) ||
      t.artist.toLowerCase().includes(q) ||
      t.album.toLowerCase().includes(q) ||
      t.genre.toLowerCase().includes(q);
    return genreOk && queryOk;
  });

  const artists = ARTISTS.filter((a) => !q || a.name.toLowerCase().includes(q));

  if (tracks.length === 0 && artists.length === 0) return emptyState(query);

  const wrap = document.createElement("div");

  if (tracks.length > 0) {
    const list = document.createElement("div");
    list.className = "track-list";
    tracks.forEach((track) => list.appendChild(makeTrackRow(track, { queue: tracks })));
    wrap.appendChild(section("Contoh di ponsel", list));
  }

  if (artists.length > 0) {
    const list = document.createElement("div");
    list.className = "track-list";
    artists.forEach((artist) => {
      const row = document.createElement("div");
      row.className = "artist-row";

      const avatar = document.createElement("span");
      avatar.className = "art artist-avatar";
      avatar.setAttribute("aria-hidden", "true");
      setArtClass(avatar, artist.art);

      const meta = document.createElement("span");
      meta.className = "track-meta";
      const name = document.createElement("span");
      name.className = "track-name";
      name.textContent = artist.name;
      const noteEl = document.createElement("span");
      noteEl.className = "track-artist";
      noteEl.textContent = artist.note;
      meta.append(name, noteEl);

      row.append(avatar, meta);
      list.appendChild(row);
    });
    wrap.appendChild(section("Artis", list));
  }

  return wrap;
}

function emptyState(query) {
  const wrap = document.createElement("div");
  wrap.className = "empty-state";

  const msg = document.createElement("p");
  msg.textContent = `Tidak ada lagu atau artis yang cocok dengan "${query}".`;

  const reset = document.createElement("button");
  reset.type = "button";
  reset.className = "btn-reset";
  reset.textContent = "Tampilkan semua";
  reset.addEventListener("click", () => {
    $("#search-input").value = "";
    document.querySelectorAll("#genre-chips .chip").forEach((chip) => {
      chip.setAttribute("aria-pressed", String(chip.dataset.genre === "Semua"));
    });
    update({ searchQuery: "", activeGenre: "Semua", liveResults: [], liveStatus: "idle", liveQuery: "" });
  });

  wrap.append(msg, reset);
  return wrap;
}

function note(text) {
  const wrap = document.createElement("div");
  wrap.className = "empty-state";
  const p = document.createElement("p");
  p.textContent = text;
  wrap.appendChild(p);
  return wrap;
}

function section(title, list) {
  const wrap = document.createElement("div");
  wrap.className = "section-block";

  const h2 = document.createElement("h2");
  h2.className = "section-title";
  h2.textContent = title;

  wrap.append(h2, list);
  return wrap;
}

import { $, clear, setArtClass } from "../dom.js";
import { ARTISTS, TRACKS } from "../data/mock.js";
import { state, update } from "../store.js";
import { makeTrackRow } from "../components/track-row.js";

export function renderSearch() {
  const results = clear($("#search-results"));
  const q = state.searchQuery.trim().toLowerCase();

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

  if (tracks.length === 0 && artists.length === 0) {
    const empty = document.createElement("div");
    empty.className = "empty-state";

    const msg = document.createElement("p");
    msg.textContent = `Tidak ada lagu atau artis yang cocok dengan "${state.searchQuery}".`;

    const reset = document.createElement("button");
    reset.type = "button";
    reset.className = "btn-reset";
    reset.textContent = "Tampilkan semua";
    reset.addEventListener("click", () => {
      $("#search-input").value = "";
      document.querySelectorAll("#genre-chips .chip").forEach((chip) => {
        chip.setAttribute("aria-pressed", String(chip.dataset.genre === "Semua"));
      });
      update({ searchQuery: "", activeGenre: "Semua" });
    });

    empty.append(msg, reset);
    results.appendChild(empty);
    return;
  }

  if (tracks.length > 0) {
    results.appendChild(section("Lagu & Album", tracks.map(makeTrackRow)));
  }

  if (artists.length > 0) {
    const list = artists.map((artist) => {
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
      const note = document.createElement("span");
      note.className = "track-artist";
      note.textContent = artist.note;
      meta.append(name, note);

      row.append(avatar, meta);
      return row;
    });

    results.appendChild(section("Artis", list));
  }
}

function section(title, nodes) {
  const wrap = document.createElement("div");
  wrap.className = "section-block";

  const h2 = document.createElement("h2");
  h2.className = "section-title";
  h2.textContent = title;

  const list = document.createElement("div");
  list.className = "track-list";
  list.append(...nodes);

  wrap.append(h2, list);
  return wrap;
}

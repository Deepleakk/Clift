import { $, clear, setArtClass } from "../dom.js";
import { ARTISTS, MIXES, TRACKS } from "../data/mock.js";
import { playTrack, state } from "../store.js";
import { makeTrackRow } from "../components/track-row.js";

export function renderLibrary() {
  const box = clear($("#library-content"));

  if (state.libTab === "playlist") {
    const list = document.createElement("div");
    list.className = "track-list";

    MIXES.forEach((mix) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "track-row";

      const art = document.createElement("span");
      art.className = "art";
      art.setAttribute("aria-hidden", "true");
      setArtClass(art, mix.art);

      const meta = document.createElement("span");
      meta.className = "track-meta";
      const name = document.createElement("span");
      name.className = "track-name";
      name.textContent = mix.title;
      const sub = document.createElement("span");
      sub.className = "track-artist";
      sub.textContent = mix.sub;
      meta.append(name, sub);

      btn.append(art, meta);
      btn.addEventListener("click", () => {
        const track = TRACKS.find((t) => t.id === mix.trackId) || TRACKS[0];
        playTrack(track, { queue: TRACKS });
      });
      list.appendChild(btn);
    });

    box.appendChild(list);
    return;
  }

  if (state.libTab === "liked") {
    const liked = TRACKS.slice(0, 3);
    const list = document.createElement("div");
    list.className = "track-list";
    liked.forEach((track) => list.appendChild(makeTrackRow(track, { queue: liked })));
    box.appendChild(list);
    return;
  }

  ARTISTS.forEach((artist) => {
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
    note.textContent = "Diikuti (contoh)";
    meta.append(name, note);

    row.append(avatar, meta);
    box.appendChild(row);
  });
}

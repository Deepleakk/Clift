import { $, clear, setArtClass } from "../dom.js";
import { MIXES, TRACKS } from "../data/mock.js";
import { playTrack } from "../store.js";
import { makeTrackRow } from "../components/track-row.js";

export function renderHome() {
  const recent = clear($("#home-recent"));

  TRACKS.slice(0, 4).forEach((track) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "recent-item";

    const art = document.createElement("span");
    art.className = "art";
    art.setAttribute("aria-hidden", "true");
    setArtClass(art, track.art);

    const meta = document.createElement("span");
    meta.className = "recent-meta";
    const name = document.createElement("span");
    name.className = "track-name";
    name.textContent = track.title;
    const artist = document.createElement("span");
    artist.className = "track-artist";
    artist.textContent = track.artist;
    meta.append(name, artist);

    btn.append(art, meta);
    btn.addEventListener("click", () => playTrack(track, { queue: TRACKS }));
    recent.appendChild(btn);
  });

  const mixes = clear($("#home-mixes"));

  MIXES.forEach((mix) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "mix-card";

    const art = document.createElement("span");
    art.className = "art";
    art.setAttribute("aria-hidden", "true");
    setArtClass(art, mix.art);

    const title = document.createElement("span");
    title.className = "mix-title";
    title.textContent = mix.title;

    const sub = document.createElement("span");
    sub.className = "mix-sub";
    sub.textContent = mix.sub;

    btn.append(art, title, sub);
    btn.addEventListener("click", () => {
      const track = TRACKS.find((t) => t.id === mix.trackId) || TRACKS[0];
      playTrack(track, { queue: TRACKS });
    });
    mixes.appendChild(btn);
  });

  const quick = clear($("#home-quick"));
  TRACKS.forEach((track) => quick.appendChild(makeTrackRow(track, { queue: TRACKS })));
}

import { $, clear, setArtClass } from "../dom.js";
import { MIXES, TRACKS } from "../data/mock.js";
import { makeTrackRow } from "../components/track-row.js";

const GREETINGS = [
  { until: 4, text: "Selamat malam" },
  { until: 11, text: "Selamat pagi" },
  { until: 15, text: "Selamat siang" },
  { until: 19, text: "Selamat sore" },
  { until: 24, text: "Selamat malam" },
];

export function greetingFor(hour) {
  return GREETINGS.find((entry) => hour < entry.until)?.text ?? "Selamat malam";
}

// Beranda. Satu layar, isi contoh. Belum ada navigasi dan belum ada pemutaran:
// yang dibangun dulu adalah susunan dan hierarkinya.
export function renderHome(now = new Date()) {
  $("#home-heading").textContent = greetingFor(now.getHours());

  // Satu kartu besar sebagai titik fokus, bukan deretan kartu yang sama rata.
  const hero = clear($("#home-hero"));
  const latest = TRACKS[0];

  const heroArt = document.createElement("span");
  heroArt.className = "art hero-art";
  heroArt.setAttribute("aria-hidden", "true");
  setArtClass(heroArt, latest.art);

  const heroMeta = document.createElement("span");
  heroMeta.className = "hero-meta";
  const heroLabel = document.createElement("span");
  heroLabel.className = "hero-label";
  heroLabel.textContent = "Lanjutkan mendengarkan";
  const heroTitle = document.createElement("span");
  heroTitle.className = "hero-title";
  heroTitle.textContent = latest.title;
  const heroSub = document.createElement("span");
  heroSub.className = "track-artist";
  heroSub.textContent = `${latest.artist} • ${latest.album}`;
  heroMeta.append(heroLabel, heroTitle, heroSub);

  hero.append(heroArt, heroMeta);

  const recent = clear($("#home-recent"));
  TRACKS.slice(1, 5).forEach((track) => {
    const item = document.createElement("div");
    item.className = "recent-item";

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

    item.append(art, meta);
    recent.appendChild(item);
  });

  const mixes = clear($("#home-mixes"));
  MIXES.forEach((mix) => {
    const card = document.createElement("div");
    card.className = "mix-card";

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

    card.append(art, title, sub);
    mixes.appendChild(card);
  });

  const quick = clear($("#home-quick"));
  TRACKS.forEach((track) => quick.appendChild(makeTrackRow(track)));
}

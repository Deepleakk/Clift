import { $, clear } from "../dom.js";
import { DUMMY_LYRICS } from "../data/mock.js";
import { state } from "../store.js";

// Pengurai LRC sederhana. Format `[mm:ss] teks` sama persis dengan yang
// dipakai LRCLIB, jadi nanti sumbernya tinggal diganti tanpa menyentuh layar.
export function parseLrc(raw) {
  return raw
    .split("\n")
    .map((line) => {
      const match = line.match(/^\[(\d{1,2}):(\d{2})\]\s*(.*)$/);
      if (!match) return null;
      const seconds = Number(match[1]) * 60 + Number(match[2]);
      return { at: seconds, text: match[3].trim() };
    })
    .filter((line) => line && line.text.length > 0);
}

let cached = null;
let lastActive = -2;

function lines() {
  if (!cached) cached = parseLrc(DUMMY_LYRICS);
  return cached;
}

export function renderLyrics() {
  const box = clear($("#lyrics-list"));
  const all = lines();
  const activeIndex = all.reduce((found, line, index) => (line.at <= state.progressSec ? index : found), -1);

  all.forEach((line, index) => {
    const p = document.createElement("p");
    p.className = "lyric-line";
    if (index === activeIndex) p.classList.add("is-active");
    p.textContent = line.text;
    box.appendChild(p);
  });

  // Gulir hanya saat baris aktif benar-benar berpindah, supaya panel tidak
  // melompat-lompat setiap detik.
  if (activeIndex !== lastActive) {
    lastActive = activeIndex;
    const active = box.querySelector(".lyric-line.is-active");
    if (active) active.scrollIntoView({ block: "center" });
  }
}

export function toggleLyrics() {
  const panel = $("#lyrics-panel");
  const button = $("#lyrics-toggle");
  const open = panel.hasAttribute("hidden");

  if (open) {
    panel.removeAttribute("hidden");
    button.setAttribute("aria-pressed", "true");
    lastActive = -2;
    renderLyrics();
  } else {
    panel.setAttribute("hidden", "");
    button.setAttribute("aria-pressed", "false");
  }
}

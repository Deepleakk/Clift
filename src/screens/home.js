import { $, clear, fmt } from "../dom.js";
import { CONTINUE, FEATURED, FORGOTTEN, LISTEN_AGAIN, QUICK_PICKS, RECENTLY_PLAYED, SUGGESTIONS } from "../data/mock.js";

const GREETINGS = [
  { until: 5, text: "Good night" },
  { until: 11, text: "Good morning" },
  { until: 17, text: "Good afternoon" },
  { until: 22, text: "Good evening" },
  { until: 24, text: "Good night" },
];

export function greetingFor(hour) {
  return GREETINGS.find((entry) => hour < entry.until)?.text ?? "Good evening";
}

function el(tag, className, value) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (value !== undefined) node.textContent = value;
  return node;
}

function thumb(tone, className) {
  const node = el("span", `thumb ${tone} ${className}`);
  node.setAttribute("aria-hidden", "true");
  return node;
}

function menuButton(title) {
  const button = el("button", "more");
  button.type = "button";
  button.dataset.menuTitle = title;
  button.setAttribute("aria-label", `Options for ${title}`);
  button.innerHTML =
    '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' +
    '<circle cx="5" cy="12" r="1.8"></circle><circle cx="12" cy="12" r="1.8"></circle>' +
    '<circle cx="19" cy="12" r="1.8"></circle></svg>';
  return button;
}

function textBlock(title, uploader, className = "card", tail) {
  const meta = el("div", `${className}-meta`);
  const text = el("div", `${className}-text`);
  text.append(el("span", `${className}-title`, title), el("span", `${className}-sub`, uploader));
  meta.append(text);

  // Durasi diletakkan sebelum tombol titik tiga supaya tombolnya rata kanan
  // di semua bagian.
  if (tail) meta.appendChild(el("span", `${className}-tail`, tail));

  meta.appendChild(menuButton(title));
  return meta;
}

function renderSuggestions() {
  const list = clear($("#suggestions"));
  SUGGESTIONS.forEach((tag) => {
    list.appendChild(el("li", "chip", `#${tag}`));
  });
}

function renderFeatured() {
  const host = clear($("#featured"));

  FEATURED.slice(0, 5).forEach((item) => {
    const card = el("article", "feature-card");
    card.append(thumb(item.tone, "feature-thumb"), textBlock(item.title, item.uploader, "feature"));
    host.appendChild(card);
  });
}

function renderCardList(hostId, items, options = {}) {
  const list = clear($(`#${hostId}`));

  items.forEach((item) => {
    const row = el("li", "card");
    const art = thumb(item.tone, options.big ? "thumb-lg" : "thumb-sm");
    const tail = item.durationSec ? fmt(item.durationSec) : "";
    row.append(art, textBlock(item.title, item.uploader, "card", tail));
    list.appendChild(row);
  });
}

export function renderHome(now = new Date()) {
  $("#greeting").textContent = `${greetingFor(now.getHours())}, user`;

  renderSuggestions();
  renderFeatured();
  renderCardList("continue", CONTINUE);
  renderCardList("recent", RECENTLY_PLAYED);
  renderCardList("forgotten", FORGOTTEN);
  renderCardList("again", LISTEN_AGAIN, { big: true });
  renderCardList("quick", QUICK_PICKS);
}

/* ---------- Menu titik tiga ---------- */

export function openSheet({ kicker, title, note }) {
  const sheet = $("#menu-sheet");
  $("#menu-kicker").textContent = kicker;
  $("#menu-title").textContent = title;
  $("#menu-note").textContent = note;
  sheet.classList.add("is-open");
  sheet.setAttribute("aria-hidden", "false");
  $("#menu-close").focus();
}

export function openMenu(title) {
  openSheet({
    kicker: "Options",
    title,
    note: "Full options will be available once playback is ready.",
  });
}

export function openProfile() {
  openSheet({
    kicker: "Account",
    title: "Not signed in",
    note: "Sign-in arrives together with playback. Until then everything here is sample data.",
  });
}

export function closeMenu() {
  const sheet = $("#menu-sheet");
  sheet.classList.remove("is-open");
  sheet.setAttribute("aria-hidden", "true");
}

export function wireMenu() {
  document.addEventListener("click", (event) => {
    const button = event.target.closest(".more");
    if (button) {
      openMenu(button.dataset.menuTitle);
      return;
    }
    if (event.target.closest("#profile")) {
      openProfile();
      return;
    }
    if (event.target.closest("#menu-close")) closeMenu();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && $("#menu-sheet").classList.contains("is-open")) closeMenu();
  });
}

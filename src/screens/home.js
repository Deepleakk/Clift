import { $, clear, fmt } from "../dom.js";
import { CONTINUE, FEATURED, FORGOTTEN, LISTEN_AGAIN, QUICK_PICKS, RECENTLY_PLAYED } from "../data/mock.js";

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

function dateLine(now) {
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(now);
}

function art(tone, className) {
  const el = document.createElement("span");
  el.className = `art ${tone}${className ? ` ${className}` : ""}`;
  el.setAttribute("aria-hidden", "true");
  return el;
}

function text(tag, className, value) {
  const el = document.createElement(tag);
  el.className = className;
  el.textContent = value;
  return el;
}

function renderFeatured() {
  const host = clear($("#featured"));
  const figure = document.createElement("figure");
  figure.className = "feature";

  const caption = document.createElement("figcaption");
  caption.className = "feature-caption";
  caption.append(
    text("span", "kicker", FEATURED.author),
    text("span", "feature-title", FEATURED.title),
    text("span", "feature-note", FEATURED.note)
  );

  figure.append(art(FEATURED.tone, "feature-art"), caption);
  host.appendChild(figure);
}

function renderContinue() {
  const list = clear($("#continue"));

  CONTINUE.forEach((item, index) => {
    const row = document.createElement("li");
    row.className = "row";
    row.append(
      text("span", "row-index", String(index + 1).padStart(2, "0")),
      (() => {
        const meta = document.createElement("span");
        meta.className = "row-meta";
        meta.append(text("span", "row-title", item.title), text("span", "row-sub", item.artist));
        return meta;
      })(),
      text("span", "row-tail kicker", "Playlist")
    );
    list.appendChild(row);
  });
}

function renderShelf(hostId, items) {
  const host = clear($(`#${hostId}`));

  items.forEach((item) => {
    const card = document.createElement("article");
    card.className = "shelf-item";
    card.append(
      art(item.tone),
      text("h3", "shelf-title", item.title),
      text("p", "shelf-sub", item.author)
    );
    host.appendChild(card);
  });
}

function renderListenAgain() {
  const list = clear($("#again"));

  LISTEN_AGAIN.forEach((item) => {
    const row = document.createElement("li");
    row.className = "row row-tall";
    const meta = document.createElement("span");
    meta.className = "row-meta";
    meta.append(text("span", "row-title", item.title), text("span", "row-sub", item.author));
    row.append(art(item.tone, "row-art"), meta);
    list.appendChild(row);
  });
}

function renderQuickPicks() {
  const list = clear($("#quick"));

  QUICK_PICKS.forEach((track) => {
    const row = document.createElement("li");
    row.className = "row";
    const meta = document.createElement("span");
    meta.className = "row-meta";
    meta.append(text("span", "row-title", track.title), text("span", "row-sub", track.artist));
    row.append(
      art(track.tone, "row-art-sm"),
      meta,
      text("span", "row-tail", fmt(track.durationSec))
    );
    list.appendChild(row);
  });
}

// Beranda. Satu layar, isi contoh, tanpa pemutaran dan tanpa navigasi.
export function renderHome(now = new Date()) {
  $("#greeting").textContent = `${greetingFor(now.getHours())}, user`;
  $("#dateline").textContent = dateLine(now);

  renderFeatured();
  renderContinue();
  renderShelf("recent", RECENTLY_PLAYED);
  renderShelf("forgotten", FORGOTTEN);
  renderListenAgain();
  renderQuickPicks();
}

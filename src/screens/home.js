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

function menuButton(id, title) {
  const button = el("button", "more");
  button.type = "button";
  button.dataset.menuId = id;
  button.dataset.menuTitle = title;
  button.setAttribute("aria-label", `Options for ${title}`);
  button.setAttribute("aria-haspopup", "dialog");
  button.innerHTML =
    '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' +
    '<circle cx="12" cy="5" r="1.8"></circle><circle cx="12" cy="12" r="1.8"></circle>' +
    '<circle cx="12" cy="19" r="1.8"></circle></svg>';
  return button;
}

function renderTags() {
  const list = clear($("#suggestions"));
  SUGGESTIONS.forEach((tag) => list.appendChild(el("li", "tag", `#${tag}`)));
}

function renderFeatured() {
  const host = clear($("#featured"));

  FEATURED.slice(0, 5).forEach((item) => {
    const card = el("article", "feature-card");
    const body = el("div", "feature-body");
    const text = el("div", "feature-text");
    text.append(el("span", "feature-title", item.title), el("span", "feature-sub", item.uploader));
    body.append(text, menuButton(item.id, item.title));

    card.append(thumb(item.tone, "feature-thumb"), body);
    host.appendChild(card);
  });
}

// Baris bertingkat: kartu kedua dan ketiga sengaja menjorok, supaya susunannya
// tidak rata seperti daftar biasa.
function renderContinue() {
  const list = clear($("#continue"));

  CONTINUE.forEach((item) => {
    const card = el("li", "stack-card");
    const text = el("div", "stack-text");
    text.append(el("span", "stack-title", item.title), el("span", "stack-sub", item.uploader));

    card.append(thumb(item.tone, "stack-thumb"), text, menuButton(item.id, item.title));
    list.appendChild(card);
  });
}

// Grid dua kolom, semua kotak 1:1 dan sama besar.
function renderRecent() {
  const host = clear($("#recent"));

  RECENTLY_PLAYED.forEach((item) => {
    const cell = el("li", "tile");

    const media = el("div", "tile-media");
    media.append(thumb(item.tone, "tile-thumb"), menuButton(item.id, item.title));

    const cap = el("div", "tile-cap");
    cap.append(el("span", "tile-title", item.title), el("span", "tile-sub", item.uploader));

    cell.append(media, cap);
    host.appendChild(cell);
  });
}

function renderRail() {
  const host = clear($("#forgotten"));

  FORGOTTEN.forEach((item) => {
    const cell = el("li", "rail-item");

    const media = el("div", "rail-media");
    media.append(thumb(item.tone, "rail-thumb"), menuButton(item.id, item.title));

    const cap = el("div", "rail-cap");
    cap.append(el("span", "rail-title", item.title), el("span", "rail-sub", item.uploader));

    cell.append(media, cap);
    host.appendChild(cell);
  });
}

// Rel kecil, bukan kartu lebar bertumpuk: bagian ini tidak boleh makan tempat.
function renderAgain() {
  const host = clear($("#again"));

  LISTEN_AGAIN.forEach((item) => {
    const card = el("li", "wide-card");
    card.append(thumb(item.tone, "wide-thumb"));

    const cap = el("div", "wide-cap");
    const text = el("div", "wide-text");
    text.append(el("span", "wide-title", item.title), el("span", "wide-sub", item.uploader));
    cap.append(text, menuButton(item.id, item.title));
    card.append(cap);
    host.appendChild(card);
  });
}

function renderQuick() {
  const list = clear($("#quick"));

  QUICK_PICKS.forEach((item) => {
    const row = el("li", "row");

    const text = el("div", "row-text");
    text.append(el("span", "row-title", item.title), el("span", "row-sub", item.uploader));

    row.append(
      thumb(item.tone, "row-thumb"),
      text,
      el("span", "row-tail", fmt(item.durationSec)),
      menuButton(item.id, item.title)
    );
    list.appendChild(row);
  });
}

export function renderHome(now = new Date()) {
  $("#greeting").textContent = `${greetingFor(now.getHours())}, user`;

  renderTags();
  renderFeatured();
  renderContinue();
  renderRecent();
  renderRail();
  renderAgain();
  renderQuick();
}

/* ---------- Kartu menu dengan sapuan lingkaran ---------- */

const reactions = new Map();
let activeMenuId = null;
let activeButton = null;
let liftedCard = null;
let hintTimer = null;

const CARD_SELECTOR = ".feature-card, .stack-card, .tile, .rail-item, .wide-card, .row";

function setPressed() {
  const liked = reactions.get(activeMenuId) ?? "";
  document.querySelectorAll(".menu .quick-btn").forEach((button) => {
    const name = button.dataset.action;
    if (name === "like" || name === "dislike") {
      button.setAttribute("aria-pressed", String(liked === name));
    }
  });
}

function showHint(text) {
  const hint = $("#menu-hint");
  hint.textContent = text;
  hint.hidden = false;
  clearTimeout(hintTimer);
  hintTimer = setTimeout(() => {
    hint.hidden = true;
  }, 1600);
}

export function openMenu(button) {
  const menu = $("#menu");
  const scrim = $("#menu-scrim");

  activeButton = button;
  activeMenuId = button.dataset.menuId;
  menu.setAttribute("aria-label", `Options for ${button.dataset.menuTitle}`);

  // Kartu yang titik tiganya ditekan diangkat di atas lapisan blur, jadi dia
  // tetap tajam sementara isi layar lain diburamkan.
  liftedCard = button.closest(CARD_SELECTOR);
  if (liftedCard) liftedCard.classList.add("is-lifted");

  // Titik pusat lingkaran: tengah tombol titik tiga.
  const rect = button.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;

  menu.setAttribute("aria-hidden", "false");
  // Blur dinyalakan langsung. Lapisan ini tidak pernah disembunyikan lagi,
  // jadi membuka panel sebelum animasi tutup selesai tidak mematikan blur.
  scrim.classList.add("is-on");

  // Ukur dulu tanpa animasi supaya kartu bisa diletakkan tanpa keluar layar.
  menu.classList.add("is-measuring");
  const width = menu.offsetWidth;
  const height = menu.offsetHeight;
  menu.classList.remove("is-measuring");

  const margin = 8;
  const left = Math.min(Math.max(margin, cx - width / 2), window.innerWidth - width - margin);
  const openUp = cy > window.innerHeight / 2;
  const top = openUp ? Math.max(margin, rect.top - height - margin) : rect.bottom + margin;

  const finalTop = Math.min(top, window.innerHeight - height - margin);
  menu.style.left = `${left}px`;
  menu.style.top = `${finalTop}px`;

  // Radius harus sampai sudut kartu terjauh, kalau tidak sudutnya terpotong.
  // clip-path dihitung relatif terhadap kotak elemennya sendiri, bukan
  // terhadap layar. Jadi titik pusatnya harus dikurangi posisi kartu dulu.
  // Kalau tombolnya sedang di luar layar (misalnya di dalam carousel yang
  // tergeser), titik pusatnya dijepit ke tepi kartu supaya animasinya tetap
  // masuk akal dan radiusnya tidak membengkak.
  const clamp = (value, min, max) => Math.min(Math.max(value, min), max);
  const localX = clamp(cx - left, 0, width);
  const localY = clamp(cy - finalTop, 0, height);

  // Dilebihkan, bukan pas-pasan: kalau baris petunjuk muncul belakangan,
  // tinggi kartu bertambah dan lingkaran yang pas akan memotong sudutnya.
  const radius = Math.ceil(
    Math.max(
      Math.hypot(localX, localY),
      Math.hypot(localX - width, localY),
      Math.hypot(localX, localY - height),
      Math.hypot(localX - width, localY - height)
    ) * 1.5 + 120
  );

  menu.style.setProperty("--cx", `${Math.round(localX)}px`);
  menu.style.setProperty("--cy", `${Math.round(localY)}px`);
  menu.style.setProperty("--r", `${radius}px`);

  setPressed();
  requestAnimationFrame(() => menu.classList.add("is-open"));
  menu.focus({ preventScroll: true });
}

export function closeMenu() {
  const menu = $("#menu");
  const scrim = $("#menu-scrim");

  menu.classList.remove("is-open");
  menu.setAttribute("aria-hidden", "true");
  scrim.classList.remove("is-on");

  const done = () => {
    menu.removeEventListener("transitionend", done);

    // Kalau panel sudah dibuka lagi sebelum transisi tutup selesai, jangan
    // lepaskan kartunya.
    if (menu.classList.contains("is-open")) return;

    // Kartu baru dilepas dari lapisan atas setelah blur selesai menghilang.
    if (liftedCard) {
      liftedCard.classList.remove("is-lifted");
      liftedCard = null;
    }
  };

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) done();
  else menu.addEventListener("transitionend", done, { once: true });
}

// navigator.clipboard sering diblokir di WebView; kalau begitu pakai cara lama.
async function copyText(text) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // lanjut ke cara cadangan
  }

  try {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    area.remove();
    return ok;
  } catch {
    return false;
  }
}

export function wireMenu() {
  document.addEventListener("click", (event) => {
    const more = event.target.closest(".more");
    if (more) {
      openMenu(more);
      return;
    }

    if (event.target.closest("#menu-scrim")) {
      closeMenu();
      return;
    }

    const action = event.target.closest(".menu-quick .quick-btn, .menu-list .action");
    if (action && !action.disabled) {
      const name = action.dataset.action;

      if (name === "like" || name === "dislike") {
        const current = reactions.get(activeMenuId);
        reactions.set(activeMenuId, current === name ? "" : name);
        setPressed();
        return;
      }

      if (name === "share") {
        const title = activeButton?.dataset.menuTitle ?? "";
        // Kalau berhasil, Android sendiri yang memunculkan toast "Copied",
        // jadi panel tidak perlu menampilkan apa-apa. Petunjuk hanya dipakai
        // saat gagal, supaya pengguna tidak bingung.
        copyText(title).then((ok) => {
          if (!ok) showHint("Could not copy this time");
        });
      }
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && $("#menu").classList.contains("is-open")) closeMenu();
  });

  // Menggulir layar di belakang panel berarti pengguna pindah perhatian;
  // panelnya ditutup. capture dipakai supaya carousel dan rel ikut terdeteksi.
  document.addEventListener(
    "scroll",
    () => {
      if ($("#menu").classList.contains("is-open")) closeMenu();
    },
    { capture: true, passive: true }
  );
}

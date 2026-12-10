export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

export function fmt(sec) {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return m + ":" + String(s).padStart(2, "0");
}

const ART_CLASSES = ["art-1", "art-2", "art-3", "art-4", "art-5", "art-6"];

export function setArtClass(el, artClass) {
  el.classList.remove(...ART_CLASSES);
  el.classList.add(artClass);
}

export function clear(el) {
  el.replaceChildren();
  return el;
}

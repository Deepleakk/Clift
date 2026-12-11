import { renderHome, wireMenu } from "./screens/home.js";

// Kerangka muat memakai pohon yang sama dengan isi asli, cuma teks dan
// gambarnya ditutup lapisan. Ukurannya identik, jadi tidak ada pergeseran.
// Angka 600 ms ini sementara, nanti diganti selama menunggu balasan YouTube.
const FAKE_LOADING_MS = 600;

function wireDock() {
  const buttons = Array.from(document.querySelectorAll(".dock-btn"));

  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      const target = button.dataset.screen;

      buttons.forEach((other) => {
        if (other === button) other.setAttribute("aria-current", "page");
        else other.removeAttribute("aria-current");
      });

      // Pindah layar tanpa animasi, sesuai permintaan.
      document.querySelectorAll(".screen").forEach((screen) => {
        screen.classList.toggle("is-active", screen.id === `screen-${target}`);
      });

      window.scrollTo({ top: 0 });
    });
  });
}

wireMenu();
wireDock();

document.body.classList.add("is-skeleton");
renderHome();

setTimeout(() => {
  document.body.classList.remove("is-skeleton");
}, FAKE_LOADING_MS);

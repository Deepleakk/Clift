import { renderHome, wireMenu } from "./screens/home.js";

// Kerangka muat memakai POHon yang sama dengan isi asli, cuma teks dan
// gambarnya ditutup lapisan. Jadi ukurannya identik dan tata letak tidak
// bergeser saat data datang. Angka 600 ms ini sementara, nanti diganti
// selama menunggu balasan YouTube.
const FAKE_LOADING_MS = 600;

wireMenu();

document.body.classList.add("is-skeleton");
renderHome();

setTimeout(() => {
  document.body.classList.remove("is-skeleton");
}, FAKE_LOADING_MS);

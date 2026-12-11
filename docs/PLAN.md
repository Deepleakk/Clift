# Rencana Proyek - YouTube Music Client

Ditulis otomatis 11 Des 2026 dini hari, selagi user tidur.
Semua keputusan di sini punya alasan yang bisa dibantah. Baca, lalu ubah kalau tidak setuju.

---

## 1. Tujuan

Aplikasi pemutar YouTube Music buatan sendiri, jalan di Android, tanpa butuh Google Play Services.
Bukan clone: kita ambil ide dari ArchiveTune dan BitChord, tapi tampilan dan alurnya punya identitas
sendiri.

Target realistis versi 1:

- [ ] Cari lagu dan memutarnya
- [ ] Login akun Google, playlist dan lagu yang disukai muncul
- [ ] Halaman Now Playing dengan cover, progres, dan kontrol dasar
- [ ] Antrean (queue) yang bisa diatur
- [ ] Tampilan ponsel yang enak dipakai

Di luar cakupan versi 1: lirik sinkron, download offline, scrobble, equalizer, Android Auto.

---

## 2. Keputusan stack

**Pilihan: web app (HTML/CSS/JS) + Capacitor sebagai pembungkus Android. Repo: Deepleakk/Kuretune.**

| Lapisan | Teknologi | Kenapa |
|---|---|---|
| UI | HTML + CSS + JavaScript (ES module), tanpa framework, tanpa build step | Bisa dibuka langsung di browser HP, iterasi detik-an. Vite ditunda: `node_modules` tidak ramah di penyimpanan HP yang mepet. |
| Shell Android | Capacitor 7 | Web code yang sama dibungkus jadi APK. Tidak perlu nulis Kotlin. Build di GitHub Actions. |
| Request jaringan | `@capacitor/core` + CapacitorHttp | Ini kunci: browser biasa diblokir CORS saat memanggil `music.youtube.com`, request native tidak. |
| API YouTube Music | `youtubei.js` | Sudah menangani InnerTube, decipher signature, dan pembacaan response. MIT. |
| Build APK | GitHub Actions + `gradlew assembleDebug` | Proot di HP tidak mungkin memasang Android SDK. CI yang pasang. |

### Kenapa bukan Rust sekarang

Rust bisa, tapi bukan titik mulai yang bagus:

- `rustc`/`cargo` belum terpasang di HP, dan Android NDK + cross-compile menambah lapisan yang harus
  di-debug lewat CI - loop-nya lambat, padahal user masih belajar.
- Bagian tersulit client YouTube bukan bahasanya, tapi protokolnya (InnerTube, poToken, signature).
  Di JavaScript sudah ada `youtubei.js`; di Rust harus ditulis sendiri.
- Jalur naik ke Rust tetap terbuka: ganti Capacitor dengan Tauri 2, UI tidak berubah sama sekali.

### Kenapa bukan Kotlin + Compose sekarang

Itu yang dipakai ArchiveTune dan BitChord, dan hasilnya memang paling halus. Tapi:

- Tidak ada JDK, Gradle, atau Android SDK di HP. Setiap perubahan harus lewat CI, 5–15 menit sekali,
  dan CI tidak bisa menunjukkan tampilan aplikasi ke user.
- Untuk pemula, umpan balik yang instan lebih penting daripada kode yang "benar secara industri".

Kalau nanti sudah nyaman, port ke Kotlin tetap mungkin: logika jaringan dan model datanya sudah jelas.

---

## 3. Arsitektur

```
┌─────────────────────────────────────┐
│  UI (HTML/CSS/TS)                   │  layar, komponen, state
├─────────────────────────────────────┤
│  api/    bungkus youtubei.js        │  search, browse, player, playlist
│  auth/   cookie + sesi              │  login WebView, simpan cookie
│  player/ kontrol audio, queue       │  <audio>, progress, next/prev
│  store/  state sederhana            │  tanpa library dulu
└─────────────────────────────────────┘
              │ Capacitor (native HTTP)
              ▼
        music.youtube.com / youtubei
```

Aturan penting: **UI tidak pernah memanggil `fetch` langsung ke YouTube.** Semua lewat `api/`, supaya
saat pindah dari browser ke Capacitor cuma satu file yang berubah.

---

## 4. Fase kerja

### Fase 1 - Kerangka yang bisa dilihat (SELESAI 11 Des 2026)
- HTML + CSS + ES module, tanpa build step. Di-serve dengan `python3 -m http.server 5173`.
- Mock data: kartu album dan daftar lagu palsu.
- Hasil: `index.html` + `src/`, sudah diuji di Chromium 360 px dan 768 px, tanpa overflow,
  nol error konsol, semua kontrol berfungsi.

### Fase 2 - Data asli tanpa login (SEBAGIAN SELESAI 11 Des 2026)
- Selesai: `server/proxy.mjs` (youtubei.js) melayani `/api/search` dan dipakai tab Cari.
  Hasil asli lengkap: judul, artis, album, durasi, cover. Terbukti jalan tanpa login.
- Selesai: `src/api/client.js` jadi satu-satunya pintu jaringan; server lokal menghindari CORS.
- Belum: Home dan Koleksi masih data contoh, butuh endpoint browse (home feed, playlist).
- Catatan: memutar audio tetap gagal tanpa cookie (lihat `AUTH.md`).

### Fase 3 - Login dan pemutaran (hari 4–6)
- WebView login Google, ambil cookie, simpan aman.
- Player audio sungguhan, progress bar, play/pause, next/prev, queue.

### Fase 4 - Bungkus jadi APK (hari 7)
- Capacitor + CapacitorHttp.
- Workflow GitHub Actions: build debug APK tiap push, artifact bisa diunduh.
- Hasil: APK terpasang di HP, bukan lagi buka browser.

### Fase 5 - Perkembangan (setelah itu)
- Library, playlist, liked songs, lirik, tema dari warna cover, dan seterusnya.
- Pilihan: pindah ke Tauri (Rust) atau Kotlin Compose.

---

## 5. Batasan lingkungan (jangan lupa)

- Shell agent jalan di **proot Debian di Android**, bukan Termux langsung, bukan chroot.
- Tidak ada JDK/Gradle/Android SDK/Rust. Node v24 dan Chromium headless ada.
- Disk `/` 106 GB, sisa ~8.7 GB setelah dibersihkan. Hemat: jangan install toolchain besar tanpa perlu.
- `web_search` rusak (402 saldo habis). Riset pakai `web_fetch` atau browser headless.
- Build APK hanya di GitHub Actions. Token repo disimpan di `agent-helper/notes.md` (di-gitignore).

---

## 6. Referensi

- rukamori/ArchiveTune - Kotlin/Compose, multi-module, `core` = parser YouTube sendiri, GPL-3.0
- kushagrasinghx/BitChord - Kotlin/Compose, multi-target (phone/TV/Wear/web), frosted glass, GPL-3.0
- LuanRT/YouTube.js - InnerTube dalam JavaScript, MIT
- NewPipeExtractor - extractor referensi untuk dunia Kotlin

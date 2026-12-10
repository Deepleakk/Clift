# Warm Turntable

Pemutar YouTube Music pribadi untuk Android. Nama masih sementara.

Status: **Fase 1 selesai.** Semua data di layar masih contoh, belum menyentuh YouTube.
Belum ada audio, belum ada login. Lihat [docs/PLAN.md](docs/PLAN.md) untuk urutan fase.

## Coba sekarang

```bash
cd /sdcard/acode/Project-Youtube-Music-Client
python3 -m http.server 5173 --bind 127.0.0.1
```

Buka `http://127.0.0.1:5173` di browser HP. Tidak perlu `npm install`, tidak perlu build.

Alasannya: ES module jalan langsung di browser, jadi tidak ada `node_modules` yang harus
dipasang di penyimpanan HP yang mepet. Vite ditunda sampai benar-benar perlu (lihat
`agent-helper/decisions.md`).

## Struktur

```
index.html              kerangka layar
src/main.js             bootstrap, router tab, wiring event
src/store.js            state + subscribe sederhana, tanpa library
src/dom.js              helper DOM, format durasi, ganti kelas artwork
src/data/mock.js        data contoh (diganti API di Fase 2)
src/components/         potongan UI yang dipakai ulang
src/screens/            satu file per layar: home, search, library, player
src/styles/app.css      token warna/tipe/spasi + layout
design/mockup.html      mockup satu file, sumber tampilan ini
docs/PLAN.md            rencana, alasan stack, fase kerja
docs/AUTH.md            login, cookie, dan kenapa audio butuh akun
docs/UI-SPEC.md         spesifikasi desain dan nilai kontras
```

Aturan yang dipegang: layar tidak memanggil jaringan sendiri. Nanti semua request keluar
lewat satu tempat supaya mudah dipindah ke Capacitor.

## Yang sudah jalan

- Tiga tab: Beranda, Cari, Koleksi
- Mini player mengambang, sheet pemutar penuh, tutup dengan Escape
- Play/pause, next/prev, scrubber, progres berjalan
- Pencarian menyaring judul, artis, album, dan genre, plus chip genre
- Empty state pencarian dengan tombol reset
- Responsif 320-768 px tanpa overflow horizontal, aman notch

## Yang belum

- Audio sungguhan
- Login akun dan cookie
- Data dari YouTube
- Bungkus APK (Capacitor) dan GitHub Actions

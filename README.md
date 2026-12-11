# Kurētune

Pemutar YouTube Music pribadi untuk Android. Nama: Kurētune. Repo: Deepleakk/Clift (nama repo menyusul).

Status: **Fase 1 selesai, Fase 2 jalan separuh.** Tab Cari sudah mengambil data asli dari
YouTube Music lewat server lokal kecil. Home dan Koleksi masih data contoh. Belum ada audio,
belum ada login. Lihat [docs/PLAN.md](docs/PLAN.md) untuk urutan fase.

## Versi

Skema `major.minor.build`:

- `major` naik kalau ada perubahan besar
- `minor` naik untuk perubahan biasa
- `build` naik satu setiap build, otomatis dari nomor run GitHub Actions

`versionCode` Android memakai nomor build yang sama, jadi APK baru selalu bisa menimpa APK lama
tanpa uninstall. Syaratnya kunci tanda tangan tetap sama, karena itu CI memakai kunci dari
GitHub Secrets, bukan kunci debug bawaan runner.

## Coba sekarang

Butuh dua terminal (atau dua background job):

```bash
cd /sdcard/acode/Project-Youtube-Music-Client

# 1. API kecil untuk YouTube Music (sekali saja npm install)
npm install
npm run api          # jalan di http://127.0.0.1:5174

# 2. Server file untuk UI
npm run serve        # jalan di http://127.0.0.1:5173
```

Buka `http://127.0.0.1:5173` di browser HP. UI sendiri tetap tanpa build step; `npm install`
hanya untuk server API.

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
server/proxy.mjs        API kecil: search lewat youtubei.js, sekaligus jalan pintas CORS
src/api/client.js       satu-satunya tempat UI memanggil jaringan
```

Aturan yang dipegang: layar tidak memanggil jaringan sendiri. Nanti semua request keluar
lewat satu tempat supaya mudah dipindah ke Capacitor.

## Yang sudah jalan

- Satu layar: **Beranda**, tanpa dock navigasi dan tanpa pemutar
- Kartu fokus "Lanjutkan mendengarkan", rak "Baru diputar", rak "Dibuat untukmu",
  dan daftar "Pilihan cepat"
- Semua isinya masih data contoh; belum ada tombol, jadi tidak ada kontrol yang diam
- Sapaan berubah menurut jam (pagi, siang, sore, malam)

Layar Cari, Koleksi, detail album, lirik, dan pemutar sudah pernah dibuat, lalu dibatalkan
karena Beranda belum selesai. Kodenya masih ada di riwayat git kalau nanti dibutuhkan lagi.

## Yang belum

- Audio sungguhan dan link stream (butuh cookie, lihat [docs/AUTH.md](docs/AUTH.md))
- Login akun dan penyimpanan cookie
- Data asli untuk Home, Koleksi, dan antrean album
- Bungkus APK (Capacitor) dan GitHub Actions

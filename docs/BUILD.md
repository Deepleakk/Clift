# Jalur Build APK

Catatan penting: **belum ada satu pun bagian di dokumen ini yang sudah dijalankan.** Semuanya
rencana langkah demi langkah, bukan hasil uji. Kalau nanti gagal di CI, itu wajar untuk percobaan
pertama, dan pesan errornya yang akan menuntun perbaikan.

Alasannya sederhana: proot di HP tidak punya JDK, Gradle, maupun Android SDK, dan kapasitas disk
tidak cukup untuk memasangnya dengan nyaman. Jadi proses build dipindahkan ke GitHub Actions,
sesuai rencana yang sudah disepakati.

---

## Urutan yang disarankan

1. **Selesaikan dulu pemutaran audio di browser.** Bungkus APK belakangan. Membungkus aplikasi
   yang belum bisa memutar lagu hanya memindahkan masalah ke tempat yang lebih sulit di-debug.
2. **Baru bungkus.** Setelah tombol play benar-benar mengeluarkan suara di browser, Capacitor
   dipasang, dan APK dibangun di CI.

---

## Langkah 1: pasang Capacitor

```bash
npm install @capacitor/core @capacitor/cli
npm install @capacitor/android @capacitor/http
npx cap init "Warm Turntable" app.warmturntable --web-dir=.
npx cap add android
```

Yang perlu diperhatikan:

- `--web-dir=.` karena UI ada di root, bukan di `dist/`. Kalau nanti pindah ke Vite, ubah jadi `dist`.
- `webDir` tidak boleh menunjuk folder yang berisi `node_modules`; Capacitor menyalin seluruh isi
  folder itu ke dalam APK.
- Setelah `cap add android`, folder `android/` muncul dan **harus ikut di-commit**, karena CI
  membangun dari folder itu.

## Langkah 2: ganti lapisan jaringan

`src/api/client.js` adalah satu-satunya file yang perlu berubah:

```js
// versi Capacitor, buang server lokal
import { CapacitorHttp } from "@capacitor/core";

export async function searchTracks(query) {
  const response = await CapacitorHttp.get({
    url: `https://music.youtube.com/youtubei/v1/search?prettyprint=false`,
    // atau panggil youtubei.js langsung; CapacitorHttp hanya untuk request mentah
  });
}
```

Cara paling sederhana: pakai `youtubei.js` di dalam WebView/APK. Karena request keluar dari
konteks native, CORS tidak berlaku dan `server/proxy.mjs` tidak diperlukan lagi.

## Langkah 3: workflow GitHub Actions

Simpan sebagai `.github/workflows/android.yml`.

```yaml
name: Build APK

on:
  push:
    branches: [main]
  workflow_dispatch:

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm

      - uses: actions/setup-java@v4
        with:
          distribution: temurin
          java-version: 21

      - name: Install dependencies
        run: npm ci

      - name: Sync Capacitor
        run: npx cap sync android

      - name: Grant execute permission for gradlew
        run: chmod +x android/gradlew

      - name: Build debug APK
        working-directory: android
        run: ./gradlew assembleDebug

      - name: Upload APK
        uses: actions/upload-artifact@v4
        with:
          name: app-debug
          path: android/app/build/outputs/apk/debug/app-debug.apk
```

Setelah workflow jalan, APK bisa diunduh dari tab **Actions** di repo, di bagian artifact.

## Langkah 4: masuk tanpa Play Services

Tidak ada yang perlu dipasang. Aplikasi ini tidak memakai Play Services sama sekali, jadi
microG atau tidak microG sama saja. Login Google terjadi di WebView lewat halaman web biasa.

---

## Yang akan sering salah

- **`npm ci` gagal** karena `package-lock.json` belum di-commit. Commit file itu.
- **Gradle butuh JDK 21**, bukan 17, untuk versi Capacitor terbaru.
- **Folder `www` atau `dist` tidak ada.** Capacitor menolak sync kalau `webDir` kosong.
- **APK terpasang tapi layar putih.** Biasanya aset tidak tersalin ke `webDir`, atau path
  absolut di HTML.
- **Build pertama lama** (5-10 menit) karena Gradle mengunduh dependency. Build berikutnya lebih
  cepat karena cache.

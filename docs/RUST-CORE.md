# Mesin Rust: mengambil data tanpa Node, tanpa axios

Catatan riset, 11 Desember 2026. Semua yang di sini **sudah dijalankan** dari crate `core/`,
kecuali bagian yang ditandai belum.

---

## 1. Kenapa Rust, dan apa artinya untuk cara mengambil data

Node punya `axios`, punya `fetch` bawaan, dan ratusan pembungkus. Di Rust semuanya disusun sendiri:
klien HTTP, penyusun JSON, penanda tangan cookie. Keuntungannya, seluruh jalur data terlihat dan
bisa dipindah ke Android (lewat JNI atau sebagai biner terpisah) tanpa bergantung pada runtime
JavaScript.

Yang dipakai sekarang, dan alasannya:

| Crate | Untuk apa | Kenapa ini |
|---|---|---|
| `ureq` 2 | klien HTTP | blocking, ringan, TLS-nya murni Rust (rustls), tidak butuh header OpenSSL. Cocok untuk HP yang tidak punya `libssl-dev`. |
| `serde` + `serde_json` | baca dan susun JSON | standar de facto, hasilnya tetap `Value` mentah supaya bentuk respons YouTube bisa dibaca bebas. |
| `sha1` | header `SAPISIDHASH` | satu-satunya kriptografi yang benar-benar dibutuhkan untuk login cookie. |

Total waktu build pertama di HP: sekitar dua menit untuk 300 lebih crate. Build berikutnya 9 detik.

**Catatan penting soal `/sdcard`:** partisi itu tidak bisa mengeksekusi biner, jadi `cargo` gagal
dengan "Permission denied" pada build script. Set `CARGO_TARGET_DIR` ke luar `/sdcard`, misalnya
`$HOME/.cache/kuretune-target`.

---

## 2. Jalur permintaan yang sudah terbukti

```bash
cd core
CARGO_TARGET_DIR=$HOME/.cache/kuretune-target cargo run -- search "daft punk"
```

Hasilnya 20 lagu dengan judul, artis, album, dan durasi asli dari YouTube Music. Tidak ada Node,
tidak ada browser, tidak ada API key.

Yang dikirim:

```
POST https://music.youtube.com/youtubei/v1/search?prettyPrint=false
Content-Type: application/json
Origin: https://music.youtube.com
X-YouTube-Client-Name: 67
X-YouTube-Client-Version: 1.20250101.01.00
Accept-Language: en-US,en;q=0.9

{
  "context": { "client": {
      "clientName": "WEB_REMIX", "clientVersion": "1.20250101.01.00",
      "hl": "en", "gl": "US" } },
  "query": "<kata kunci>",
  "params": "EgWKAQIIAWoSEAUQCRAEEAMQChAQEBUQDhAR"
}
```

`params` itu yang membatasi hasil ke lagu saja. Tanpa itu, YouTube mengembalikan campuran album,
video, dan podcast, dan setiap jenis memakai susunan kolom yang berbeda. Nilainya sendiri bisa
diambil dari chip "Songs" di respons pertama, tapi untuk sekarang boleh dipatok karena bentuknya
stabil sejak lama.

**Bentuk kolom `flexColumns`:**

- Dengan `params` lagu: `["Da Funk", "Daft Punk • Homework • 5:29", "47M plays"]`
- Tanpa `params`: `["Veridis Quo", "Song • 5:46", "115M plays"]`

Karena itu pengurainya (`core/src/parse.rs`) memisahkan bagian dengan `•`, membuang:
label jenis (`Song`, `Lagu`, `Video`), jam (`5:29`), jumlah penonton (`47M plays`), dan tanggal
episode (`Nov 21, 2025`). Enam unit test menjaga aturan ini.

---

## 3. Login cookie di Rust

Tidak ada OAuth yang perlu didaftarkan. Yang dibutuhkan cuma cookie hasil login browser, lalu satu
header turunan:

```
SAPISIDHASH <detik>_<sha1("<detik> <SAPISID> <origin>")>
```

Sudah diimplementasikan di `core/src/net.rs` (`sapisid_hash`). Sudah dijalankan, tapi **belum diuji
dengan cookie asli**, karena cookie itu baru ada setelah aplikasi punya WebView yang dipakai login.

Cookie yang perlu disimpan: `SID`, `HSID`, `SSID`, `APISID`, `SAPISID` (dan `__Secure-3PAPISID`
sebagai cadangan).

---

## 4. Bagian yang masih mahal: poToken dan decipher

Dua hal ini yang membuat client YouTube sulit, dan di Rust keduanya belum dikerjakan.

### 4a. poToken

YouTube meminta token bukti bahwa permintaan datang dari penjelajah sungguhan. Token itu dihitung
oleh skrip anti-bot mereka (BotGuard) yang **hanya berjalan sebagai JavaScript**.

Pilihan, dari yang paling masuk akal:

1. **WebView aplikasi.** Karena aplikasi ini toh punya WebView (Capacitor), token bisa dicetak di
   sana, lalu dikirim ke mesin Rust lewat jembatan. Ini yang dipakai BitChord.
2. **Sisipkan mesin JS di Rust** (`rquickjs` atau `boa`), lalu jalankan BotGuard di dalamnya.
   Murni Rust, tapi satu dependensi berat dan rawan berubah setiap YouTube mengubah skrip.
3. **Layanan poToken pihak ketiga** (`bgutil-ytdlp-pot-provider`). Cepat, tapi menambah ketergantungan
   pada server orang lain.

Untuk sekarang: **opsi 1**, karena tidak menambah dependensi dan memakai bagian yang sudah ada.

### 4b. Decipher tanda tangan

Kalau URL audio yang keluar mengandung parameter `n`, URL itu di-throttle dan perlu dihitung ulang
dengan fungsi yang ada di dalam skrip pemutar YouTube. Sama seperti poToken: itu JavaScript.

Pilihan:

1. **Hindari.** Beberapa klien (IOS, ANDROID_VR, TVHTML5) mengembalikan URL langsung tanpa `n`.
   Harus diuji ulang setelah cookie ada.
2. **Jalankan skrip pemutar di mesin JS** yang sama dengan poToken.
3. **Serahkan ke NewPipeExtractor** kalau nanti pindah ke Kotlin.

---

## 5. Rencana sambungan ke aplikasi

Sekarang mesin Rust berdiri sendiri (bisa dijalankan dari terminal). Tiga cara menyambungkannya,
berurut dari paling murah:

1. **Lewat WebView (sekarang paling realistis).** Mesin Rust dikompilasi jadi WASM, dipanggil dari
   JS. Satu sumber kode untuk web dan Android.
2. **Sebagai biner terpisah** yang dijalankan aplikasi (butuh paket tambahan di APK, aneh untuk app
   ponsel).
3. **Sebagai pustaka JNI** ke Kotlin kalau nanti pindah ke Compose.

Belum ada yang dipilih. Yang jelas, `core/` sudah tidak lagi sekadar kerangka: dia benar-benar
mengambil dan membaca data asli.

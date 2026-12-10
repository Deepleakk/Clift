# Login, Cookie, dan Kenapa Audio Tidak Bisa Diputar Tanpa Akun

Dokumen ini menjawab pertanyaan: bagaimana cara "connect akun YouTube" tanpa Play Services, dan
dari mana link stream audio sebenarnya datang.

---

## 1. Hasil percobaan langsung (11 Des 2026, dari HP ini)

Script: `scripts/innertube-spike.mjs`.

| Langkah | Hasil |
|---|---|
| `POST music.youtube.com/youtubei/v1/search` tanpa login | **200 OK**, dapat `videoId` asli |
| `POST .../v1/player` client `ANDROID_MUSIC` | `LOGIN_REQUIRED` - "Please sign in" |
| client `IOS` | HTTP 400 |
| client `ANDROID_VR` | `LOGIN_REQUIRED` |
| client `TVHTML5` | `LOGIN_REQUIRED` |
| client `WEB_REMIX` | `UNPLAYABLE` - "The page needs to be reloaded" |
| client `WEB_EMBEDDED_PLAYER` | `ERROR` - "This video is unavailable" |
| client `MWEB` | `UNPLAYABLE` |
| semua di atas + `visitorData` | tetap gagal, tidak ada perubahan |
| `GET` URL audio | tidak pernah sampai sini, karena URL-nya tidak pernah keluar |

Kesimpulan: **metadata boleh anonim, audio tidak.**

---

## 2. Kenapa

YouTube tidak lagi mengirim URL stream ke klien yang tidak bisa membuktikan dirinya. Dua tembok:

1. **poToken** - token "proof of origin" yang dihitung di dalam browser oleh skrip anti-bot YouTube
   (BotGuard). Kalau tidak ada, server menganggap permintaan datang dari bot. Ini yang membuat banyak
   proyek pihak ketiga rusak sejak 2024–2025.
2. **Login** - akun yang sudah login dianggap lebih dipercaya, dan sebagian besar client memakai jalan
   ini karena jauh lebih sederhana daripada membuat poToken.

**microG tidak membantu di sini.** microG adalah pengganti Google Play Services di level Android: dia
membuat aplikasi *mengira* Play Services ada. Cookie Google tidak pernah lewat microG. Jadi jangan
berharap login lewat microG.

---

## 3. Cara yang benar: login lewat halaman web

Alur yang dipakai InnerTune, Metrolist, dan aplikasi sejenis:

```
User buka app
   │
   ├─ tekan "Sign in"
   ▼
WebView membuka accounts.google.com
   │   user mengetik email + password seperti di browser biasa
   ▼
Setelah berhasil, Google menaruh cookie di WebView
   │
   ├─ baca CookieManager.getCookie("https://music.youtube.com")
   ▼
Cookie yang dibutuhkan:
   SID, HSID, SSID, APISID, SAPISID
   (ditambah __Secure-3PAPISID untuk beberapa endpoint)
   │
   ├─ simpan (idealnya terenkripsi, bukan plain text)
   ▼
Setiap request ke InnerTube membawa cookie itu
   ▼
Server YouTube menganggap kita pengguna login → URL audio keluar
```

Header otorisasi kalau server minta `SAPISIDHASH`:

```
Authorization: SAPISIDHASH <unix_time>_<sha1(unix_time + " " + SAPISID + " " + origin)>
Origin: https://music.youtube.com
```

`youtubei.js` sudah mendukung cookie string langsung:

```ts
const yt = await Innertube.create({ cookie: "SID=...; HSID=...; SSID=...; APISID=...; SAPISID=..." });
```

---

## 4. Yang perlu diingat saat menulis kodenya nanti

- **Jangan pernah commit cookie.** Cookie = akses penuh ke akun Google. Simpan di storage aplikasi,
  dan di `.gitignore` kalau berupa file.
- **Jangan taruh login di server.** Ini aplikasi pribadi; login harus terjadi di perangkat user.
- **Cookie bisa kedaluwarsa.** App harus bisa mendeteksi `LOGIN_REQUIRED` lalu meminta login ulang.
- **CORS.** Browser biasa tidak boleh memanggil `music.youtube.com`. Karena itu request harus lewat
  CapacitorHttp (native), bukan `fetch` biasa.
- **poToken.** Kalau nanti tetap kena blokir walau sudah login, langkah berikutnya adalah poToken
  provider (`bgutil-ytdlp-pot-provider`). Simpan sebagai rencana cadangan, bukan langkah pertama.

---

## 5. Rencana cadangan kalau login tidak cukup

Urut dari paling ringan:

1. Login + cookie (utama).
2. Login + poToken dari provider pihak ketiga.
3. Wrapper: jalankan `music.youtube.com` asli di WebView, UI kita hanya sebagai kerangka. Jelek untuk
   desain, tapi selalu jalan karena pemutarnya resmi.
4. Server bantu di rumah/VPS yang mengekstrak URL (yt-dlp). Butuh server, tidak cocok untuk app pribadi
   yang berdiri sendiri.

---

## 6. Ringkasan satu paragraf

Tanpa akun, app bisa mencari lagu dan menampilkan daftar, tapi tidak bisa memutar apa pun. Dengan
cookie hasil login WebView, `player` mengembalikan URL audio dan pemutaran jalan. microG bukan bagian
dari solusi ini.

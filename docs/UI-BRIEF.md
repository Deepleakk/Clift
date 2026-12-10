# Brief UI - untuk gemini (dan untuk user)

## Konteks

Aplikasi pemutar YouTube Music pribadi, Android, dibungkus Capacitor.
UI ditulis **HTML + CSS + TypeScript polos** (belum pakai React/Svelte). Jadi mockup harus HTML/CSS
murni yang bisa dibuka langsung sebagai file, tanpa build step.

Referensi rasa, bukan untuk ditiru:
- **ArchiveTune** - bersih, Material 3, warna ikut cover album.
- **BitChord** - gaya Apple Music, cover besar, bilah kaca buram (frosted glass).

Yang dicari: **identitas sendiri**, bukan tiruan dua app di atas.

## Yang harus dibuat

### 1. `design/mockup.html` - satu file, self-contained
- Tanpa CDN, tanpa library, tanpa gambar eksternal. Ikon pakai SVG inline. Cover album pakai gradien
  CSS sebagai placeholder.
- Lebar ponsel (360–430 px), tinggi layar penuh, `dvh`.
- Layar yang wajib ada:
  1. **Home** - sapaan, shelf "Recently played", "Made for you" (kartu horizontal scroll)
  2. **Search** - kolom cari, chip genre, hasil (lagu + album + artis)
  3. **Now Playing (mini)** - bar tipis di atas navigasi bawah, cover kecil + judul + tombol play
  4. **Now Playing (full)** - cover besar, judul/artis, progres, kontrol, antrean di bawah
  5. **Library** - playlist, lagu yang disukai, artis diikuti
- Navigasi antar layar boleh pakai JS kecil (toggle class), asal bukan framework.
- State: minimal satu tombol play/pause yang benar-benar mengubah ikon, dan progres yang bisa digeser.

### 2. `docs/UI-SPEC.md` - spesifikasi, bukan gambar
- **Dua arah desain** yang berbeda jelas, masing-masing 3 kalimat + nama. Lalu pilih satu dan jelaskan
  kenapa.
- Token: warna (permukaan, teks, aksen, garis), tipografi (skala ukuran + ketebalan), radius, spasi,
  bayangan.
- Aturan gerak: durasi dan easing untuk transisi antar layar, buka now playing, dan perubahan state.
- Pastikan **kontras teks minimal 4.5:1**, target sentuh minimal 44×44 px, dan aman terhadap notch
  (pakai `env(safe-area-inset-*)`).

## Larangan

- Jangan menyalin aset, ikon, atau nama dari ArchiveTune/BitChord.
- Jangan pakai Tailwind, Bootstrap, atau CDN apa pun.
- Jangan sentuh folder `agent-helper/`, `scripts/`, atau file di luar `design/` dan `docs/`.

## Kalau tidak punya tool file

Tulis HTML lengkapnya langsung di pesan, dan tulis spesifikasinya di bawahnya. Nanti saya yang
menyimpan ke file.

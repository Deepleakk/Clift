// Data contoh untuk Fase 1. Diganti hasil youtubei.js di Fase 2.
// Judul dan artis fiktif supaya tidak ada yang mengira ini data asli.

export const TRACKS = [
  { id: 0, title: "Hujan di Stasiun", artist: "Kamar Senja", album: "Peron 4", genre: "Lo-Fi", durationSec: 214, art: "art-1" },
  { id: 1, title: "Lampu Kuning", artist: "Raka Pratama", album: "Jalan Pulang", genre: "Indie", durationSec: 198, art: "art-2" },
  { id: 2, title: "Kopi Pagi", artist: "Trio Selatan", album: "Meja Kayu", genre: "Jazz", durationSec: 245, art: "art-3" },
  { id: 3, title: "Sinyal Malam", artist: "Frekuensi", album: "Gelombang 02", genre: "Elektronik", durationSec: 186, art: "art-4" },
  { id: 4, title: "Catatan Kertas", artist: "Nadia & Band", album: "Buku Harian", genre: "Indie", durationSec: 229, art: "art-5" },
  { id: 5, title: "Pita Kaset 98", artist: "Kamar Senja", album: "Arsip Pribadi", genre: "Lo-Fi", durationSec: 173, art: "art-6" },
];

export const MIXES = [
  { title: "Fokus Tengah Malam", sub: "Lo-Fi dan ketukan pelan", art: "art-4", trackId: 0, albumId: "al-gelombang" },
  { title: "Indie Lokal Pilihan", sub: "Gitar akustik dan vokal hangat", art: "art-2", trackId: 1, albumId: "al-jalan-pulang" },
  { title: "Sudut Jazz", sub: "Piano dan saksofon santai", art: "art-3", trackId: 2, albumId: "al-meja-kayu" },
  { title: "Sintesis Analog", sub: "Elektronik ritmis", art: "art-6", trackId: 3, albumId: "al-peron4" },
];

export const ARTISTS = [
  { name: "Kamar Senja", note: "Artis contoh", art: "art-1" },
  { name: "Raka Pratama", note: "Artis contoh", art: "art-2" },
  { name: "Trio Selatan", note: "Artis contoh", art: "art-3" },
];

// Album contoh. Bentuknya sama dengan yang nanti datang dari API, jadi
// penggantian data tidak mengubah layar.
export const ALBUMS = [
  { id: "al-peron4", title: "Peron 4", artist: "Kamar Senja", year: 1998, art: "art-1", trackIds: [0, 5, 4] },
  { id: "al-jalan-pulang", title: "Jalan Pulang", artist: "Raka Pratama", year: 2004, art: "art-2", trackIds: [1, 4, 2] },
  { id: "al-meja-kayu", title: "Meja Kayu", artist: "Trio Selatan", year: 2011, art: "art-3", trackIds: [2, 0, 3] },
  { id: "al-gelombang", title: "Gelombang 02", artist: "Frekuensi", year: 2019, art: "art-4", trackIds: [3, 5, 1] },
];

export function albumById(id) {
  return ALBUMS.find((album) => album.id === id) || null;
}

// Lirik contoh dalam bentuk LRC: [detik] teks. Nanti diisi LRCLIB yang
// formatnya sama, jadi pengurainya tidak perlu diubah.
export const DUMMY_LYRICS = `[00:00] (musik)
[00:12] Hujan turun di peron yang sepi
[00:20] Jam dinding berdetak pelan
[00:28] Aku menunggu kereta terakhir
[00:36] Yang mungkin takkan datang
[00:45] Lampu kuning berkedip di ujung
[00:53] Membawa pulang semua cerita
[01:02] Tentang kota yang tak pernah tidur
[01:10] Dan kita yang selalu pergi
[01:21] (musik)
[01:38] Hujan reda, peron pun lengang
[01:46] Kereta datang membawa pagi
[01:55] Aku pulang dengan tangan kosong
[02:04] Tapi hati sudah sampai`;

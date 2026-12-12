package com.kure.tune.data

// Isi contoh. Bentuknya sama dengan data asli yang nanti datang dari YouTube.

data class Item(
    val id: String,
    val title: String,
    val uploader: String,
    val tone: Int,
    val durationSec: Int = 0,
)

// Playlist punya sampul sendiri dan daftar lagu di dalamnya.
data class Playlist(
    val id: String,
    val title: String,
    val author: String,
    val tone: Int,
    val tracks: List<Item>,
)

// Saran acak di deretan pil atas. Sengaja tidak memakai tanda #.
val PillIdeas = listOf(
    "Late night",
    "City pop",
    "Focus",
    "Warm up",
    "Slow morning",
    "Discover",
    "Rainy day",
    "Instrumental",
    "Drive home",
    "New picks",
)

fun randomPills(count: Int = 4): List<String> = PillIdeas.shuffled().take(count)

val Featured = listOf(
    Item("f1", "Late Night Lo-Fi", "Kurētune Editorial", 2),
    Item("f2", "Rainy Window", "Kamar Senja", 5),
    Item("f3", "Sunday Jazz", "Trio Selatan", 1),
    Item("f4", "Analog Funk", "Frekuensi", 4),
)

val Community = listOf(
    Playlist(
        id = "p1",
        title = "NCS Essentials",
        author = "NoCopyrightSounds",
        tone = 3,
        tracks = listOf(
            Item("p1t1", "Flutter", "Diamond Eyes", 0, 240),
            Item("p1t2", "C U Again", "Jéja, Mikk Mäe", 3, 203),
            Item("p1t3", "Weakness", "Prismo", 5, 198),
            Item("p1t4", "Cartoon", "Futuristik", 2, 187),
            Item("p1t5", "Skyline", "Elektronomia", 4, 221),
        ),
    ),
    Playlist(
        id = "p2",
        title = "Late Shift",
        author = "Kamar Senja",
        tone = 1,
        tracks = listOf(
            Item("p2t1", "Peron 4", "Kamar Senja", 0, 193),
            Item("p2t2", "Jalan Pulang", "Kamar Senja", 4, 208),
            Item("p2t3", "Meja Kayu", "Kamar Senja", 1, 176),
        ),
    ),
    Playlist(
        id = "p3",
        title = "Sunday Slow",
        author = "Trio Selatan",
        tone = 6,
        tracks = listOf(
            Item("p3t1", "Kopi Pagi", "Trio Selatan", 1, 245),
            Item("p3t2", "Hujan Tipis", "Trio Selatan", 7, 212),
            Item("p3t3", "Papan Tulis", "Trio Selatan", 2, 198),
            Item("p3t4", "Sore Panjang", "Trio Selatan", 5, 231),
        ),
    ),
    Playlist(
        id = "p4",
        title = "Warehouse Finds",
        author = "Frekuensi",
        tone = 4,
        tracks = listOf(
            Item("p4t1", "Sinyal Malam", "Frekuensi", 5, 186),
            Item("p4t2", "Gelombang 02", "Frekuensi", 3, 201),
        ),
    ),
)

// Bagian kolase: campuran potongan 1:1, 4:3, dan 16:9.
val Collage = listOf(
    Item("m1", "Rekaman Kamar", "Nadia & Band", 0),
    Item("m2", "Pita Coba-coba", "Kamar Senja", 4),
    Item("m3", "Demo 2019", "Raka Pratama", 6),
    Item("m4", "Arsip Pribadi", "Kamar Senja", 5),
    Item("m5", "Buku Harian", "Nadia & Band", 7),
)

val QuickPicks = listOf(
    Item("q1", "Hujan di Stasiun", "Kamar Senja", 0, 214),
    Item("q2", "Lampu Kuning", "Raka Pratama", 2, 198),
    Item("q3", "Kopi Pagi", "Trio Selatan", 1, 245),
    Item("q4", "Sinyal Malam", "Frekuensi", 5, 186),
    Item("q5", "Catatan Kertas", "Nadia & Band", 7, 229),
)

val Forgotten = listOf(
    Item("g1", "Demo 2019", "Raka Pratama", 6),
    Item("g2", "Rekaman Kamar", "Nadia & Band", 0),
    Item("g3", "Pita Coba-coba", "Kamar Senja", 4),
    Item("g4", "Meja Kayu", "Trio Selatan", 1),
)

val ListenAgain = listOf(
    Item("l1", "Sinyal Malam", "Frekuensi", 5),
    Item("l2", "Hujan di Stasiun", "Kamar Senja", 0),
    Item("l3", "Gelombang 02", "Frekuensi", 3),
)

fun formatDuration(seconds: Int): String = "%d:%02d".format(seconds / 60, seconds % 60)

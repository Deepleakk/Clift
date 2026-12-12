package com.kure.tune.data

// Isi contoh. Bentuknya sama dengan data asli yang nanti datang dari YouTube.

data class Item(
    val id: String,
    val title: String,
    val uploader: String,
    val tone: Int,
    val durationSec: Int = 0,
)

val Suggestions = listOf("phonk", "city pop", "brat", "afrobeats", "shoegaze", "hyperpop")

val Featured = listOf(
    Item("f1", "Late Night Lo-Fi", "Kurētune Editorial", 2),
    Item("f2", "Rainy Window", "Kamar Senja", 5),
    Item("f3", "Sunday Jazz", "Trio Selatan", 1),
    Item("f4", "Analog Funk", "Frekuensi", 4),
    Item("f5", "Quiet Hours", "Nadia & Band", 3),
)

val ContinueListening = listOf(
    Item("c1", "Peron 4", "Kamar Senja", 0),
    Item("c2", "Jalan Pulang", "Raka Pratama", 4),
    Item("c3", "Meja Kayu", "Trio Selatan", 1),
)

val RecentlyPlayed = listOf(
    Item("r1", "Gelombang 02", "Frekuensi", 3),
    Item("r2", "Arsip Pribadi", "Kamar Senja", 5),
    Item("r3", "Buku Harian", "Nadia & Band", 7),
    Item("r4", "Kopi Pagi", "Trio Selatan", 1),
)

val Forgotten = listOf(
    Item("g1", "Demo 2019", "Raka Pratama", 6),
    Item("g2", "Rekaman Kamar", "Nadia & Band", 0),
    Item("g3", "Pita Coba-coba", "Kamar Senja", 4),
)

val ListenAgain = listOf(
    Item("l1", "Sinyal Malam", "Frekuensi", 5),
    Item("l2", "Hujan di Stasiun", "Kamar Senja", 0),
)

val QuickPicks = listOf(
    Item("q1", "Hujan di Stasiun", "Kamar Senja", 0, 214),
    Item("q2", "Lampu Kuning", "Raka Pratama", 2, 198),
    Item("q3", "Kopi Pagi", "Trio Selatan", 1, 245),
    Item("q4", "Sinyal Malam", "Frekuensi", 5, 186),
    Item("q5", "Catatan Kertas", "Nadia & Band", 7, 229),
    Item("q6", "Pita Kaset 98", "Kamar Senja", 6, 173),
)

fun formatDuration(seconds: Int): String = "%d:%02d".format(seconds / 60, seconds % 60)

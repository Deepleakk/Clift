package com.kure.tune.ui

import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.geometry.RoundRect
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Outline
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.PathOperation
import androidx.compose.ui.graphics.Shape
import androidx.compose.ui.unit.Density
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import kotlin.math.hypot
import kotlin.math.max

// Bentuk panel titik tiga: persegi bersudut bulat yang dibuka oleh lingkaran
// dari titik yang ditekan. Dipakai sebagai Modifier.clip sambil radiusnya
// dianimasikan dari 0 ke jarak sudut terjauh.
class CircleRevealShape(
    private val center: Offset,
    private val radius: Dp,
    private val corner: Dp = 16.dp,
) : Shape {
    override fun createOutline(size: Size, layoutDirection: LayoutDirection, density: Density): Outline {
        if (size.width <= 0f || size.height <= 0f) {
            return Outline.Rectangle(Rect(Offset.Zero, size))
        }

        val radiusPx = with(density) { radius.toPx() }
        // Radius 0 (panel belum dibuka) memakai kotak kosong: aman digambar dan
        // tidak memaksa lapisan menghitung path yang belum ada isinya.
        if (radiusPx <= 0f) return Outline.Rectangle(Rect(0f, 0f, 0f, 0f))

        val circle = Path().apply { addOval(Rect(center = center, radius = radiusPx)) }
        val cornerPx = with(density) { corner.toPx() }
        val card = Path().apply {
            addRoundRect(RoundRect(Rect(Offset.Zero, size), CornerRadius(cornerPx, cornerPx)))
        }

        // Irisan: lingkaran yang membesar memotong kartu, jadi tepi kartu tetap
        // bersudut bulat dan tidak ada bagian yang bocor keluar panel.
        val visible = Path()
        visible.op(circle, card, PathOperation.Intersect)
        if (visible.isEmpty) return Outline.Rectangle(Rect(0f, 0f, 0f, 0f))
        return Outline.Generic(visible)
    }
}

// Posisi panel setelah diukur: pojok kiri atas, arah buka, dan titik pusat
// lingkaran relatif terhadap panel (bukan terhadap layar).
data class MenuPlacement(
    val topLeft: Offset,
    val openUp: Boolean,
    val revealCenter: Offset,
)

fun placeMenu(anchor: Rect, panel: Size, screen: Size, margin: Float): MenuPlacement {
    val dotX = anchor.center.x
    val dotY = anchor.center.y

    val left = (dotX - panel.width / 2f)
        .coerceIn(margin, max(margin, screen.width - panel.width - margin))

    // Buka ke atas kalau tombolnya ada di paruh bawah layar, supaya panel tidak
    // menutupi jempol dan tidak keluar layar.
    val openUp = dotY > screen.height / 2f
    val wantedTop = if (openUp) anchor.top - panel.height - margin else anchor.bottom + margin
    val top = wantedTop.coerceIn(margin, max(margin, screen.height - panel.height - margin))

    // Kalau tombolnya di luar layar (misalnya di carousel yang tergeser),
    // titik pusatnya dijepit ke tepi panel agar animasi tetap masuk akal.
    val localX = (dotX - left).coerceIn(0f, panel.width)
    val localY = (dotY - top).coerceIn(0f, panel.height)

    return MenuPlacement(Offset(left, top), openUp, Offset(localX, localY))
}

// Radius minimum yang menutup seluruh panel dari titik pusatnya.
fun revealRadius(center: Offset, size: Size): Float = max(
    max(hypot(center.x, center.y), hypot(center.x - size.width, center.y)),
    max(hypot(center.x, center.y - size.height), hypot(center.x - size.width, center.y - size.height)),
)

package com.kure.tune.ui

import android.widget.Toast
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.platform.LocalClipboardManager
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.kure.tune.data.Item

// Panel titik tiga. Isi tombolnya mengikuti versi web: tiga ikon di atas,
// daftar tindakan di bawah, semuanya dipisah garis rambut.
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun OptionsSheet(item: Item, onDismiss: () -> Unit) {
    val sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true)
    var reaction by remember(item.id) { mutableStateOf<String?>(null) }

    val clipboard = LocalClipboardManager.current
    val context = LocalContext.current

    ModalBottomSheet(
        onDismissRequest = onDismiss,
        sheetState = sheetState,
        containerColor = Palette.Card,
        contentColor = Palette.Ink,
    ) {
        Column(Modifier.fillMaxWidth().padding(bottom = 28.dp)) {
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceEvenly) {
                QuickAction(
                    label = "Like",
                    active = reaction == "like",
                    onClick = { reaction = if (reaction == "like") null else "like" },
                ) { ThumbUpGlyph(if (reaction == "like") Palette.Accent else Palette.Ink) }

                QuickAction(
                    label = "Dislike",
                    active = reaction == "dislike",
                    onClick = { reaction = if (reaction == "dislike") null else "dislike" },
                ) { ThumbDownGlyph(if (reaction == "dislike") Palette.Accent else Palette.Ink) }

                QuickAction(
                    label = "Share",
                    active = false,
                    onClick = {
                        clipboard.setText(AnnotatedString(item.title))
                        Toast.makeText(context, "Copied", Toast.LENGTH_SHORT).show()
                    },
                ) { ShareGlyph(Palette.Ink) }
            }

            Hairline()

            ActionRow("Add to playlist", enabled = false) {}
            Hairline()
            ActionRow("Download", enabled = false) {}
            Hairline()
            ActionRow("Info", enabled = false) {}
        }
    }
}

@Composable
private fun Hairline() {
    Box(Modifier.fillMaxWidth().height(1.dp).background(Palette.Hair))
}

@Composable
private fun QuickAction(
    label: String,
    active: Boolean,
    onClick: () -> Unit,
    glyph: @Composable () -> Unit,
) {
    Box(
        Modifier
            .width(84.dp)
            .height(52.dp)
            .clip(RoundedCornerShape(14.dp))
            .clickable(onClick = onClick),
        contentAlignment = Alignment.Center,
    ) {
        glyph()
    }
}

@Composable
private fun ActionRow(label: String, enabled: Boolean, onClick: () -> Unit) {
    Row(
        Modifier
            .fillMaxWidth()
            .height(46.dp)
            .let { if (enabled) it.clickable(onClick = onClick) else it }
            .padding(horizontal = 20.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Text(
            label,
            color = if (enabled) Palette.Ink else Palette.InkDim,
            fontSize = 15.sp,
            fontFamily = Type.Ui,
            modifier = Modifier.weight(1f),
        )
        if (!enabled) {
            Surface(
                shape = RoundedCornerShape(50),
                color = Palette.Card,
                border = BorderStroke(1.dp, Palette.Hair),
            ) {
                Text(
                    "SOON",
                    color = Palette.InkDim,
                    fontSize = 9.sp,
                    fontWeight = FontWeight.SemiBold,
                    fontFamily = Type.Ui,
                    modifier = Modifier.padding(horizontal = 6.dp, vertical = 2.dp),
                )
            }
        }
    }
}

/* ---------- Ikon vektor ---------- */

@Composable
private fun ThumbUpGlyph(color: androidx.compose.ui.graphics.Color) {
    androidx.compose.foundation.Canvas(Modifier.size(22.dp)) {
        val s = size.width
        val stroke = 1.7.dp.toPx()
        val path = androidx.compose.ui.graphics.Path().apply {
            moveTo(s * 0.42f, s * 0.36f)
            lineTo(s * 0.58f, s * 0.16f)
            lineTo(s * 0.62f, s * 0.18f)
            lineTo(s * 0.62f, s * 0.36f)
            lineTo(s * 0.82f, s * 0.36f)
            lineTo(s * 0.72f, s * 0.82f)
            lineTo(s * 0.30f, s * 0.82f)
            lineTo(s * 0.30f, s * 0.40f)
            close()
        }
        drawPath(path, color, style = androidx.compose.ui.graphics.drawscope.Stroke(stroke))
        drawLine(color, androidx.compose.ui.geometry.Offset(s * 0.18f, s * 0.40f), androidx.compose.ui.geometry.Offset(s * 0.18f, s * 0.82f), stroke)
    }
}

@Composable
private fun ThumbDownGlyph(color: androidx.compose.ui.graphics.Color) {
    androidx.compose.foundation.Canvas(Modifier.size(22.dp)) {
        val s = size.width
        val stroke = 1.7.dp.toPx()
        val path = androidx.compose.ui.graphics.Path().apply {
            moveTo(s * 0.42f, s * 0.64f)
            lineTo(s * 0.58f, s * 0.84f)
            lineTo(s * 0.62f, s * 0.82f)
            lineTo(s * 0.62f, s * 0.64f)
            lineTo(s * 0.82f, s * 0.64f)
            lineTo(s * 0.72f, s * 0.18f)
            lineTo(s * 0.30f, s * 0.18f)
            lineTo(s * 0.30f, s * 0.60f)
            close()
        }
        drawPath(path, color, style = androidx.compose.ui.graphics.drawscope.Stroke(stroke))
        drawLine(color, androidx.compose.ui.geometry.Offset(s * 0.18f, s * 0.18f), androidx.compose.ui.geometry.Offset(s * 0.18f, s * 0.60f), stroke)
    }
}

@Composable
private fun ShareGlyph(color: androidx.compose.ui.graphics.Color) {
    androidx.compose.foundation.Canvas(Modifier.size(22.dp)) {
        val s = size.width
        val stroke = 1.7.dp.toPx()
        drawLine(color, androidx.compose.ui.geometry.Offset(s * 0.5f, s * 0.62f), androidx.compose.ui.geometry.Offset(s * 0.5f, s * 0.16f), stroke)
        drawLine(color, androidx.compose.ui.geometry.Offset(s * 0.5f, s * 0.16f), androidx.compose.ui.geometry.Offset(s * 0.34f, s * 0.32f), stroke)
        drawLine(color, androidx.compose.ui.geometry.Offset(s * 0.5f, s * 0.16f), androidx.compose.ui.geometry.Offset(s * 0.66f, s * 0.32f), stroke)
        drawLine(color, androidx.compose.ui.geometry.Offset(s * 0.22f, s * 0.50f), androidx.compose.ui.geometry.Offset(s * 0.22f, s * 0.86f), stroke)
        drawLine(color, androidx.compose.ui.geometry.Offset(s * 0.22f, s * 0.86f), androidx.compose.ui.geometry.Offset(s * 0.78f, s * 0.86f), stroke)
        drawLine(color, androidx.compose.ui.geometry.Offset(s * 0.78f, s * 0.86f), androidx.compose.ui.geometry.Offset(s * 0.78f, s * 0.50f), stroke)
    }
}

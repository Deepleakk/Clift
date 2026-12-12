package com.kure.tune.ui

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.kure.tune.data.ContinueListening
import com.kure.tune.data.Featured
import com.kure.tune.data.Forgotten
import com.kure.tune.data.Item
import com.kure.tune.data.ListenAgain
import com.kure.tune.data.QuickPicks
import com.kure.tune.data.RecentlyPlayed
import com.kure.tune.data.Suggestions
import com.kure.tune.data.formatDuration

@Composable
fun KuretuneApp() {
    Box(Modifier.fillMaxSize().background(Palette.Paper)) {
        LazyColumn(
            modifier = Modifier.fillMaxSize(),
            contentPadding = androidx.compose.foundation.layout.PaddingValues(
                start = Dimens.gutter,
                end = Dimens.gutter,
                top = 20.dp,
                bottom = 100.dp,
            ),
            verticalArrangement = Arrangement.spacedBy(0.dp),
        ) {
            item { Masthead() }
            item { Spacer(Modifier.height(16.dp)) }
            item { TagRow() }
            item { Spacer(Modifier.height(22.dp)) }

            item { SectionLabel("Made for you") }
            item { FeatureCarousel() }
            item { Spacer(Modifier.height(26.dp)) }

            item { SectionLabel("Continue listening") }
            item { StackRows(ContinueListening) }
            item { Spacer(Modifier.height(26.dp)) }

            item { SectionLabel("Recently played") }
            item { TileGrid(RecentlyPlayed) }
            item { Spacer(Modifier.height(26.dp)) }

            item { SectionLabel("Forgotten playlists") }
            item { Rail(Forgotten) }
            item { Spacer(Modifier.height(26.dp)) }

            item { SectionLabel("Listen again") }
            item { WideRail(ListenAgain) }
            item { Spacer(Modifier.height(26.dp)) }

            item { SectionLabel("Quick picks") }
            item { QuickRows(QuickPicks) }
            item { Spacer(Modifier.height(24.dp)) }

            item {
                Text(
                    "Sample data · not connected to YouTube yet",
                    color = Palette.InkDim,
                    fontSize = Dimens.micro,
                    fontFamily = Type.Ui,
                )
            }
        }

        FloatingDock(Modifier.align(Alignment.BottomCenter).padding(bottom = 15.dp))
    }
}

/* ---------- Bagian atas ---------- */

@Composable
private fun Masthead() {
    Row(
        modifier = Modifier.fillMaxWidth(),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.SpaceBetween,
    ) {
        Text(
            "Good evening, user",
            color = Palette.Ink,
            fontSize = Dimens.greeting,
            fontWeight = FontWeight.Bold,
            fontFamily = Type.Display,
            maxLines = 1,
            overflow = TextOverflow.Ellipsis,
            modifier = Modifier.weight(1f, fill = false),
        )
        Box(
            modifier = Modifier
                .size(Dimens.touch)
                .clip(CircleShape)
                .background(Palette.Card),
            contentAlignment = Alignment.Center,
        ) {
            Text("U", color = Palette.InkDim, fontSize = Dimens.itemSub, fontFamily = Type.Display)
        }
    }
}

@Composable
private fun TagRow() {
    LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
        items(Suggestions) { tag ->
            Surface(
                shape = RoundedCornerShape(50),
                color = Palette.Card,
                border = androidx.compose.foundation.BorderStroke(1.dp, Palette.Rule),
            ) {
                Text(
                    "#$tag",
                    color = Palette.InkDim,
                    fontSize = Dimens.itemSub,
                    fontFamily = Type.Ui,
                    modifier = Modifier.padding(horizontal = 13.dp, vertical = 7.dp),
                )
            }
        }
    }
}

@Composable
private fun SectionLabel(text: String) {
    Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.padding(bottom = 12.dp)) {
        Box(Modifier.size(6.dp).clip(CircleShape).background(Palette.Accent))
        Spacer(Modifier.width(8.dp))
        Text(text, color = Palette.Ink, fontSize = Dimens.sectionLabel, fontWeight = FontWeight.SemiBold, fontFamily = Type.Display)
    }
}

/* ---------- Kartu ---------- */

@Composable
private fun Thumb(tone: Int, modifier: Modifier, shape: Int = 10) {
    Box(
        modifier
            .clip(RoundedCornerShape(shape.dp))
            .background(ToneColors[tone % ToneColors.size]),
    )
}

@Composable
private fun MoreDots() {
    Column(
        modifier = Modifier.size(Dimens.touch),
        verticalArrangement = Arrangement.Center,
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        repeat(3) {
            Box(Modifier.size(3.dp).clip(CircleShape).background(Palette.InkDim))
            if (it < 2) Spacer(Modifier.height(3.dp))
        }
    }
}

@Composable
private fun FeatureCarousel() {
    LazyRow(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
        items(Featured) { item ->
            Column(
                Modifier
                    .fillParentMaxWidth(0.86f)
                    .clip(RoundedCornerShape(Dimens.radius))
                    .background(Palette.Card),
            ) {
                Thumb(item.tone, Modifier.fillMaxWidth().aspectRatio(4f / 3f), shape = 0)
                Row(
                    Modifier.fillMaxWidth().padding(start = 14.dp, end = 4.dp, top = 10.dp, bottom = 10.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Column(Modifier.weight(1f)) {
                        Text(item.title, color = Palette.Ink, fontSize = Dimens.itemTitle, fontWeight = FontWeight.SemiBold, fontFamily = Type.Display, maxLines = 1, overflow = TextOverflow.Ellipsis)
                        Text(item.uploader, color = Palette.InkDim, fontSize = Dimens.itemSub, fontFamily = Type.Ui, maxLines = 1, overflow = TextOverflow.Ellipsis)
                    }
                    MoreDots()
                }
            }
        }
    }
}

@Composable
private fun StackRows(items: List<Item>) {
    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
        items.forEach { item -> ListRow(item, thumbSize = 48.dp, tail = null) }
    }
}

@Composable
private fun QuickRows(items: List<Item>) {
    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
        items.forEach { item -> ListRow(item, thumbSize = 44.dp, tail = formatDuration(item.durationSec)) }
    }
}

@Composable
private fun ListRow(item: Item, thumbSize: androidx.compose.ui.unit.Dp, tail: String?) {
    Row(
        Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(Dimens.radius))
            .background(Palette.Card)
            .padding(start = 12.dp, top = 8.dp, bottom = 8.dp, end = 4.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Thumb(item.tone, Modifier.size(thumbSize))
        Spacer(Modifier.width(12.dp))
        Column(Modifier.weight(1f)) {
            Text(item.title, color = Palette.Ink, fontSize = Dimens.itemTitle, fontWeight = FontWeight.SemiBold, fontFamily = Type.Display, maxLines = 1, overflow = TextOverflow.Ellipsis)
            Text(item.uploader, color = Palette.InkDim, fontSize = Dimens.itemSub, fontFamily = Type.Ui, maxLines = 1, overflow = TextOverflow.Ellipsis)
        }
        if (tail != null) {
            Text(tail, color = Palette.InkDim, fontSize = Dimens.itemSub, fontFamily = Type.Ui)
            Spacer(Modifier.width(4.dp))
        }
        MoreDots()
    }
}

@Composable
private fun TileGrid(items: List<Item>) {
    Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
        items.chunked(2).forEach { pair ->
            Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                pair.forEach { item -> PlaylistTile(item, Modifier.weight(1f)) }
                if (pair.size == 1) Spacer(Modifier.weight(1f))
            }
        }
    }
}

@Composable
private fun PlaylistTile(item: Item, modifier: Modifier) {
    Box(
        modifier
            .aspectRatio(4f / 5f)
            .clip(RoundedCornerShape(Dimens.radius))
            .background(Palette.Card),
    ) {
        Column {
            Box(Modifier.fillMaxWidth().aspectRatio(1f)) {
                Thumb(item.tone, Modifier.fillMaxSize(), shape = 0)
                Box(Modifier.align(Alignment.BottomEnd).padding(2.dp)) { MoreDots() }
            }
            Column(Modifier.padding(start = 9.dp, end = 9.dp, top = 5.dp)) {
                Text(item.title, color = Palette.Ink, fontSize = 13.sp, fontWeight = FontWeight.SemiBold, fontFamily = Type.Display, maxLines = 1, overflow = TextOverflow.Ellipsis)
                Text(item.uploader, color = Palette.InkDim, fontSize = 10.sp, fontFamily = Type.Ui, maxLines = 1, overflow = TextOverflow.Ellipsis)
            }
        }
    }
}

@Composable
private fun Rail(items: List<Item>) {
    LazyRow(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
        items(items) { item ->
            Box(
                Modifier
                    .width(150.dp)
                    .aspectRatio(4f / 5f)
                    .clip(RoundedCornerShape(Dimens.radius))
                    .background(Palette.Card),
            ) {
                Column {
                    Box(Modifier.fillMaxWidth().aspectRatio(1f)) {
                        Thumb(item.tone, Modifier.fillMaxSize(), shape = 0)
                        Box(Modifier.align(Alignment.BottomEnd).padding(2.dp)) { MoreDots() }
                    }
                    Column(Modifier.padding(start = 9.dp, end = 9.dp, top = 4.dp)) {
                        Text(item.title, color = Palette.Ink, fontSize = 13.sp, fontWeight = FontWeight.SemiBold, fontFamily = Type.Display, maxLines = 1, overflow = TextOverflow.Ellipsis)
                        Text(item.uploader, color = Palette.InkDim, fontSize = 10.sp, fontFamily = Type.Ui, maxLines = 1, overflow = TextOverflow.Ellipsis)
                    }
                }
            }
        }
    }
}

@Composable
private fun WideRail(items: List<Item>) {
    LazyRow(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
        items(items) { item ->
            Column(
                Modifier
                    .width(168.dp)
                    .clip(RoundedCornerShape(Dimens.radius))
                    .background(Palette.Card),
            ) {
                Thumb(item.tone, Modifier.fillMaxWidth().aspectRatio(16f / 9f), shape = 0)
                Row(Modifier.padding(start = 12.dp, top = 8.dp, bottom = 8.dp, end = 4.dp), verticalAlignment = Alignment.CenterVertically) {
                    Column(Modifier.weight(1f)) {
                        Text(item.title, color = Palette.Ink, fontSize = 13.sp, fontWeight = FontWeight.SemiBold, fontFamily = Type.Display, maxLines = 1, overflow = TextOverflow.Ellipsis)
                        Text(item.uploader, color = Palette.InkDim, fontSize = 10.sp, fontFamily = Type.Ui, maxLines = 1, overflow = TextOverflow.Ellipsis)
                    }
                    MoreDots()
                }
            }
        }
    }
}

/* ---------- Dock ---------- */

@Composable
private fun FloatingDock(modifier: Modifier = Modifier) {
    Surface(
        modifier = modifier,
        shape = RoundedCornerShape(50),
        color = Palette.Card,
        border = androidx.compose.foundation.BorderStroke(1.dp, Palette.Rule),
    ) {
        Row(
            modifier = Modifier.padding(horizontal = 6.dp, vertical = 4.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(4.dp),
        ) {
            DockIcon(active = true) { HomeGlyph() }
            SearchButton()
            DockIcon(active = false) { PlaylistGlyph() }
        }
    }
}

@Composable
private fun DockIcon(active: Boolean, glyph: @Composable () -> Unit) {
    Box(Modifier.size(width = 52.dp, height = 48.dp), contentAlignment = Alignment.Center) {
        glyph()
    }
}

@Composable
private fun SearchButton() {
    Box(
        Modifier
            .size(width = 64.dp, height = 56.dp)
            .clip(RoundedCornerShape(20.dp))
            .background(Palette.Accent),
        contentAlignment = Alignment.Center,
    ) {
        SearchGlyph(Palette.AccentInk)
    }
}

@Composable
private fun HomeGlyph(color: Color = Palette.InkDim) {
    Canvas(Modifier.size(22.dp)) {
        val w = size.width
        val h = size.height
        val stroke = 1.7.dp.toPx()
        drawLine(color, Offset(w * 0.14f, h * 0.46f), Offset(w * 0.5f, h * 0.16f), stroke, StrokeCap.Round)
        drawLine(color, Offset(w * 0.5f, h * 0.16f), Offset(w * 0.86f, h * 0.46f), stroke, StrokeCap.Round)
        drawLine(color, Offset(w * 0.22f, h * 0.42f), Offset(w * 0.22f, h * 0.84f), stroke, StrokeCap.Round)
        drawLine(color, Offset(w * 0.78f, h * 0.42f), Offset(w * 0.78f, h * 0.84f), stroke, StrokeCap.Round)
        drawLine(color, Offset(w * 0.22f, h * 0.84f), Offset(w * 0.78f, h * 0.84f), stroke, StrokeCap.Round)
    }
}

@Composable
private fun SearchGlyph(color: Color) {
    Canvas(Modifier.size(24.dp)) {
        val stroke = 2.dp.toPx()
        drawCircle(color, radius = size.width * 0.3f, center = Offset(size.width * 0.44f, size.height * 0.44f), style = Stroke(stroke))
        drawLine(color, Offset(size.width * 0.66f, size.height * 0.66f), Offset(size.width * 0.88f, size.height * 0.88f), stroke, StrokeCap.Round)
    }
}

@Composable
private fun PlaylistGlyph(color: Color = Palette.InkDim) {
    Canvas(Modifier.size(22.dp)) {
        val stroke = 1.7.dp.toPx()
        listOf(0.2f, 0.5f, 0.8f).forEach { y ->
            drawLine(color, Offset(size.width * 0.38f, size.height * y), Offset(size.width * 0.9f, size.height * y), stroke, StrokeCap.Round)
            drawCircle(color, radius = stroke * 0.7f, center = Offset(size.width * 0.16f, size.height * y))
        }
    }
}

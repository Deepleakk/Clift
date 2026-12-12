package com.kure.tune.ui

import android.os.Build
import androidx.compose.animation.core.animateDpAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.mutableStateMapOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.blur
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.layout.boundsInRoot
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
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

private enum class Tab { Home, Search, Library }

@Composable
fun KuretuneApp() {
    var tab by remember { mutableStateOf(Tab.Home) }
    var menuTarget by remember { mutableStateOf<MenuTarget?>(null) }
    var menuVisible by remember { mutableStateOf(false) }
    val reactions = remember { mutableStateMapOf<String, String>() }

    // Blur latar panel hanya ada di Android 12 ke atas. Di bawah itu panel
    // memakai lapisan gelap sebagai gantinya (docs/UI-SPEC.md 7.7).
    val blurSupported = Build.VERSION.SDK_INT >= Build.VERSION_CODES.S
    val blurTarget = if (menuVisible && blurSupported) 14.dp else 0.dp
    val blurRadius by animateDpAsState(blurTarget, tween(durationMillis = 240), label = "menu-blur")

    fun openMenu(item: Item, anchor: Rect) {
        menuTarget = MenuTarget(item, anchor)
        menuVisible = true
    }

    Box(Modifier.fillMaxSize().background(Palette.Paper)) {
        Box(
            Modifier
                .fillMaxSize()
                .then(if (blurRadius > 0.dp) Modifier.blur(blurRadius) else Modifier),
        ) {
            Box(Modifier.fillMaxSize().statusBarsPadding()) {
                when (tab) {
                    Tab.Home -> HomeContent(onMore = ::openMenu)
                    Tab.Search -> PlaceholderScreen(
                        title = "Search",
                        note = "Searching arrives with the data layer. For now everything lives on Home.",
                    )
                    Tab.Library -> PlaceholderScreen(
                        title = "Your playlists",
                        note = "Playlists appear here after you sign in with a Google account.",
                    )
                }
            }

            // Dock melayang: jarak 15 dp dari bawah, ditambah ruang tombol sistem.
            FloatingDock(
                selected = tab,
                onSelect = { tab = it },
                modifier = Modifier
                    .align(Alignment.BottomCenter)
                    .navigationBarsPadding()
                    .padding(bottom = 15.dp),
            )
        }

        menuTarget?.let { target ->
            MenuOverlay(
                target = target,
                visible = menuVisible,
                reaction = reactions[target.item.id],
                onReaction = { value ->
                    if (value == null) reactions.remove(target.item.id) else reactions[target.item.id] = value
                },
                onDismiss = { menuVisible = false },
                onClosed = { menuTarget = null },
            )
        }
    }
}

@Composable
private fun HomeContent(onMore: (Item, Rect) -> Unit) {
    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(start = 16.dp, end = 16.dp, top = 20.dp, bottom = 100.dp),
    ) {
        item { Masthead() }
        item { Spacer(Modifier.height(16.dp)) }
        item { TagRow() }
        item { Spacer(Modifier.height(22.dp)) }

        item { SectionLabel("Made for you") }
        item { FeatureCarousel(onMore) }
        item { Spacer(Modifier.height(26.dp)) }

        item { SectionLabel("Continue listening") }
        item { StackRows(ContinueListening, onMore) }
        item { Spacer(Modifier.height(26.dp)) }

        item { SectionLabel("Recently played") }
        item { TileGrid(RecentlyPlayed, onMore) }
        item { Spacer(Modifier.height(26.dp)) }

        item { SectionLabel("Forgotten playlists") }
        item { Rail(Forgotten, onMore) }
        item { Spacer(Modifier.height(26.dp)) }

        item { SectionLabel("Listen again") }
        item { WideRail(ListenAgain, onMore) }
        item { Spacer(Modifier.height(26.dp)) }

        item { SectionLabel("Quick picks") }
        item { QuickRows(QuickPicks, onMore) }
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
}

@Composable
private fun PlaceholderScreen(title: String, note: String) {
    Column(Modifier.fillMaxSize().padding(horizontal = 20.dp, vertical = 24.dp)) {
        Text(title, color = Palette.Ink, fontSize = 22.sp, fontWeight = FontWeight.Bold, fontFamily = Type.Display)
        Spacer(Modifier.height(8.dp))
        Text(note, color = Palette.InkDim, fontSize = 14.sp, fontFamily = Type.Ui)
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
                border = BorderStroke(1.dp, Palette.Rule),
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
private fun MoreDots(onClick: (Rect) -> Unit) {
    // Kotak tombol dipakai panel sebagai titik pusat lingkaran reveal dan
    // patokan arah buka (atas atau bawah).
    var bounds by remember { mutableStateOf(Rect.Zero) }

    Box(
        modifier = Modifier
            .size(Dimens.touch)
            .clip(CircleShape)
            .onGloballyPositioned { bounds = it.boundsInRoot() }
            .clickable { onClick(bounds) },
        contentAlignment = Alignment.Center,
    ) {
        Column(verticalArrangement = Arrangement.Center, horizontalAlignment = Alignment.CenterHorizontally) {
            repeat(3) { index ->
                Box(Modifier.size(3.dp).clip(CircleShape).background(Palette.InkDim))
                if (index < 2) Spacer(Modifier.height(3.dp))
            }
        }
    }
}

@Composable
private fun FeatureCarousel(onMore: (Item, Rect) -> Unit) {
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
                    Modifier.fillMaxWidth().padding(start = 14.dp, top = 6.dp, bottom = 6.dp, end = 2.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Column(Modifier.weight(1f)) {
                        Text(item.title, color = Palette.Ink, fontSize = Dimens.itemTitle, fontWeight = FontWeight.SemiBold, fontFamily = Type.Display, maxLines = 1, overflow = TextOverflow.Ellipsis)
                        Text(item.uploader, color = Palette.InkDim, fontSize = Dimens.itemSub, fontFamily = Type.Ui, maxLines = 1, overflow = TextOverflow.Ellipsis)
                    }
                    MoreDots { anchor -> onMore(item, anchor) }
                }
            }
        }
    }
}

@Composable
private fun StackRows(items: List<Item>, onMore: (Item, Rect) -> Unit) {
    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
        items.forEach { item -> ListRow(item, 48.dp, null, onMore) }
    }
}

@Composable
private fun QuickRows(items: List<Item>, onMore: (Item, Rect) -> Unit) {
    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
        items.forEach { item -> ListRow(item, 44.dp, formatDuration(item.durationSec), onMore) }
    }
}

@Composable
private fun ListRow(item: Item, thumbSize: Dp, tail: String?, onMore: (Item, Rect) -> Unit) {
    Row(
        Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(Dimens.radius))
            .background(Palette.Card)
            .padding(start = 12.dp, top = 4.dp, bottom = 4.dp, end = 2.dp),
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
        MoreDots { anchor -> onMore(item, anchor) }
    }
}

@Composable
private fun TileGrid(items: List<Item>, onMore: (Item, Rect) -> Unit) {
    Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
        items.chunked(2).forEach { pair ->
            Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                pair.forEach { item -> PlaylistTile(item, Modifier.weight(1f), onMore) }
                if (pair.size == 1) Spacer(Modifier.weight(1f))
            }
        }
    }
}

@Composable
private fun PlaylistTile(item: Item, modifier: Modifier, onMore: (Item, Rect) -> Unit) {
    Box(
        modifier
            .aspectRatio(4f / 5f)
            .clip(RoundedCornerShape(Dimens.radius))
            .background(Palette.Card),
    ) {
        Column {
            Box(Modifier.fillMaxWidth().aspectRatio(1f)) {
                Thumb(item.tone, Modifier.fillMaxSize(), shape = 0)
                Box(Modifier.align(Alignment.BottomEnd).padding(2.dp)) { MoreDots { anchor -> onMore(item, anchor) } }
            }
            Column(Modifier.padding(start = 9.dp, end = 9.dp, top = 5.dp)) {
                Text(item.title, color = Palette.Ink, fontSize = 13.sp, fontWeight = FontWeight.SemiBold, fontFamily = Type.Display, maxLines = 1, overflow = TextOverflow.Ellipsis)
                Text(item.uploader, color = Palette.InkDim, fontSize = 10.sp, fontFamily = Type.Ui, maxLines = 1, overflow = TextOverflow.Ellipsis)
            }
        }
    }
}

@Composable
private fun Rail(items: List<Item>, onMore: (Item, Rect) -> Unit) {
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
                        Box(Modifier.align(Alignment.BottomEnd).padding(2.dp)) { MoreDots { anchor -> onMore(item, anchor) } }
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
private fun WideRail(items: List<Item>, onMore: (Item, Rect) -> Unit) {
    LazyRow(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
        items(items) { item ->
            Column(
                Modifier
                    .width(168.dp)
                    .clip(RoundedCornerShape(Dimens.radius))
                    .background(Palette.Card),
            ) {
                Thumb(item.tone, Modifier.fillMaxWidth().aspectRatio(16f / 9f), shape = 0)
                Row(
                    Modifier.padding(start = 12.dp, top = 6.dp, bottom = 6.dp, end = 2.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Column(Modifier.weight(1f)) {
                        Text(item.title, color = Palette.Ink, fontSize = 13.sp, fontWeight = FontWeight.SemiBold, fontFamily = Type.Display, maxLines = 1, overflow = TextOverflow.Ellipsis)
                        Text(item.uploader, color = Palette.InkDim, fontSize = 10.sp, fontFamily = Type.Ui, maxLines = 1, overflow = TextOverflow.Ellipsis)
                    }
                    MoreDots { anchor -> onMore(item, anchor) }
                }
            }
        }
    }
}

/* ---------- Dock ---------- */

@Composable
private fun FloatingDock(selected: Tab, onSelect: (Tab) -> Unit, modifier: Modifier = Modifier) {
    Surface(
        modifier = modifier,
        shape = RoundedCornerShape(50),
        color = Palette.Card,
        border = BorderStroke(1.dp, Palette.Rule),
    ) {
        Row(
            modifier = Modifier.padding(horizontal = 6.dp, vertical = 4.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(4.dp),
        ) {
            DockButton(selected = selected == Tab.Home, onClick = { onSelect(Tab.Home) }) {
                HomeGlyph(if (selected == Tab.Home) Palette.Ink else Palette.InkDim)
            }
            SearchButton(onClick = { onSelect(Tab.Search) })
            DockButton(selected = selected == Tab.Library, onClick = { onSelect(Tab.Library) }) {
                PlaylistGlyph(if (selected == Tab.Library) Palette.Ink else Palette.InkDim)
            }
        }
    }
}

@Composable
private fun DockButton(selected: Boolean, onClick: () -> Unit, glyph: @Composable () -> Unit) {
    Box(
        Modifier
            .size(width = 52.dp, height = 48.dp)
            .clip(RoundedCornerShape(24.dp))
            .clickable(onClick = onClick),
        contentAlignment = Alignment.Center,
    ) {
        glyph()
    }
}

@Composable
private fun SearchButton(onClick: () -> Unit) {
    Box(
        Modifier
            .size(width = 64.dp, height = 56.dp)
            .clip(RoundedCornerShape(20.dp))
            .background(Palette.Accent)
            .clickable(onClick = onClick),
        contentAlignment = Alignment.Center,
    ) {
        SearchGlyph(Palette.AccentInk)
    }
}

@Composable
private fun HomeGlyph(color: Color) {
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
private fun PlaylistGlyph(color: Color) {
    Canvas(Modifier.size(22.dp)) {
        val stroke = 1.7.dp.toPx()
        listOf(0.2f, 0.5f, 0.8f).forEach { y ->
            drawLine(color, Offset(size.width * 0.38f, size.height * y), Offset(size.width * 0.9f, size.height * y), stroke, StrokeCap.Round)
            drawCircle(color, radius = stroke * 0.7f, center = Offset(size.width * 0.16f, size.height * y))
        }
    }
}

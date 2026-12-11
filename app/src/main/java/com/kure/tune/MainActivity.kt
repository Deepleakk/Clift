package com.kure.tune

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.Font
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.kure.tune.R

// Palet dan ukuran diambil dari docs/UI-SPEC.md.
private val Paper = Color(0xFF0E1411)
private val Card = Color(0xFF171E19)
private val Ink = Color(0xFFF1EEE7)
private val InkDim = Color(0xFF9DAA9F)
private val Accent = Color(0xFFA8C686)

// Dua huruf yang sama dengan versi web, sekarang dalam bentuk TTF karena
// Compose tidak membaca woff2.
private val Bricolage = FontFamily(Font(R.font.bricolagegrotesque))
private val Jakarta = FontFamily(Font(R.font.plusjakartasans))

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent { HomeScreen() }
    }
}

@Composable
private fun HomeScreen() {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(Paper)
            .padding(horizontal = 16.dp, vertical = 16.dp),
    ) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween,
        ) {
            Text(
                "Good evening, user",
                color = Ink,
                fontSize = 26.sp,
                fontWeight = FontWeight.Bold,
                fontFamily = Bricolage,
            )
            Spacer(
                modifier = Modifier
                    .size(44.dp)
                    .clip(CircleShape)
                    .background(Card),
            )
        }

        Spacer(Modifier.height(16.dp))

        Text("Made for you", color = Ink, fontSize = 17.sp, fontWeight = FontWeight.SemiBold, fontFamily = Bricolage)

        Spacer(Modifier.height(12.dp))

        LazyColumn(verticalArrangement = Arrangement.spacedBy(8.dp)) {
            items(3) { index ->
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(16.dp))
                        .background(Card)
                        .padding(12.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Spacer(
                        modifier = Modifier
                            .size(48.dp)
                            .clip(RoundedCornerShape(10.dp))
                            .background(Accent.copy(alpha = 0.25f)),
                    )
                    Spacer(Modifier.width(12.dp))
                    Column {
                        Text("Sample playlist $index", color = Ink, fontSize = 16.sp, fontFamily = Bricolage)
                        Text("Sample uploader", color = InkDim, fontSize = 12.sp, fontFamily = Jakarta)
                    }
                }
            }
        }
    }
}

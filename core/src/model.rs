use serde::{Deserialize, Serialize};

/// Satu lagu hasil pencarian, sudah bersih dari bentuk mentah YouTube.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct Track {
    /// ID video YouTube, dipakai untuk meminta link audio nanti.
    pub id: String,
    pub title: String,
    /// Nama artis, dipisah koma kalau lebih dari satu.
    pub artist: String,
    pub album: String,
    /// Durasi dalam detik. 0 kalau durasinya tidak terbaca.
    pub duration_sec: u32,
    /// URL gambar sampul, kalau ada.
    pub thumbnail: Option<String>,
}

impl Track {
    pub fn new(id: impl Into<String>, title: impl Into<String>) -> Self {
        Self {
            id: id.into(),
            title: title.into(),
            artist: String::new(),
            album: String::new(),
            duration_sec: 0,
            thumbnail: None,
        }
    }

    /// Format durasi untuk ditampilkan, misalnya 245 menjadi "4:05".
    pub fn duration_label(&self) -> String {
        format!("{}:{:02}", self.duration_sec / 60, self.duration_sec % 60)
    }
}

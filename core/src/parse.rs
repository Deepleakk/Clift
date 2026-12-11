use serde_json::Value;

use crate::model::Track;

/// Mengumpulkan lagu dari respons pencarian YouTube Music.
///
/// Bentuk responsnya berlapis: `MusicCardShelfRenderer`, `ItemSectionRenderer`,
/// `musicShelfRenderer`, dan seterusnya. Karena itu pencariannya rekursif:
/// telusuri seluruh pohon, ambil setiap `musicResponsiveListItemRenderer`.
pub fn collect_tracks(root: &Value) -> Vec<Track> {
    let mut out = Vec::new();
    walk(root, &mut out);
    out
}

fn walk(node: &Value, out: &mut Vec<Track>) {
    match node {
        Value::Array(items) => {
            for item in items {
                walk(item, out);
            }
        }
        Value::Object(map) => {
            if let Some(item) = map.get("musicResponsiveListItemRenderer") {
                if let Some(track) = parse_item(item) {
                    out.push(track);
                }
                return;
            }
            for (_key, value) in map {
                walk(value, out);
            }
        }
        _ => {}
    }
}

fn parse_item(item: &Value) -> Option<Track> {
    let id = video_id(item)?;
    let columns = flex_columns(item);

    let title = columns
        .first()
        .cloned()
        .filter(|text| !text.is_empty())?;

    let rest = columns.iter().skip(1).cloned().collect::<Vec<_>>().join(" ");
    let duration_sec = find_duration(&rest);
    let (artist, album) = split_credit(&strip_duration(&rest));

    Some(Track {
        id,
        title,
        artist,
        album,
        duration_sec,
        thumbnail: thumbnail(item),
    })
}

fn video_id(item: &Value) -> Option<String> {
    let direct = item
        .get("playlistItemData")
        .and_then(|data| data.get("videoId"))
        .and_then(Value::as_str);

    if let Some(id) = direct {
        return Some(id.to_string());
    }

    let nested = item
        .get("overlay")
        .and_then(|overlay| overlay.get("musicItemThumbnailOverlayRenderer"))
        .and_then(|renderer| renderer.get("content"))
        .and_then(|content| content.get("musicPlayButtonRenderer"))
        .and_then(|button| button.get("playNavigationEndpoint"))
        .and_then(|endpoint| endpoint.get("watchEndpoint"))
        .and_then(|watch| watch.get("videoId"))
        .and_then(Value::as_str);

    nested.map(str::to_string)
}

/// Mengambil teks dari `flexColumns`. Kolom pertama judul, sisanya keterangan
/// campur aduk yang susunannya berubah menurut bahasa dan jenis hasil.
fn flex_columns(item: &Value) -> Vec<String> {
    let columns = match item.get("flexColumns").and_then(Value::as_array) {
        Some(columns) => columns,
        None => return Vec::new(),
    };

    columns
        .iter()
        .filter_map(|column| {
            column
                .get("musicResponsiveListItemFlexColumnRenderer")
                .and_then(|renderer| renderer.get("text"))
                .map(text_of)
        })
        .collect()
}

/// `text` bisa berisi `simpleText` atau `runs`. Keduanya perlu ditangani.
fn text_of(text: &Value) -> String {
    if let Some(simple) = text.get("simpleText").and_then(Value::as_str) {
        return simple.to_string();
    }

    let runs = match text.get("runs").and_then(Value::as_array) {
        Some(runs) => runs,
        None => return String::new(),
    };

    runs.iter()
        .filter_map(|run| run.get("text").and_then(Value::as_str))
        .collect::<Vec<_>>()
        .join("")
}

fn thumbnail(item: &Value) -> Option<String> {
    let sources = item
        .get("thumbnail")
        .and_then(|thumb| thumb.get("musicThumbnailRenderer"))
        .and_then(|renderer| renderer.get("thumbnail"))
        .and_then(|thumb| thumb.get("thumbnails"))
        .and_then(Value::as_array)?;

    sources
        .last()
        .and_then(|entry| entry.get("url"))
        .and_then(Value::as_str)
        .map(str::to_string)
}

/// Mencari pola `m:ss` di dalam teks, misalnya "Song • 4:05".
fn find_duration(text: &str) -> u32 {
    let bytes: Vec<char> = text.chars().collect();

    for start in 0..bytes.len() {
        if !bytes[start].is_ascii_digit() {
            continue;
        }
        if let Some(seconds) = read_clock(&bytes[start..]) {
            return seconds;
        }
    }

    0
}

fn read_clock(chars: &[char]) -> Option<u32> {
    let mut index = 0;
    let mut minutes = 0u32;

    while index < chars.len() && chars[index].is_ascii_digit() && index < 3 {
        minutes = minutes * 10 + chars[index].to_digit(10)?;
        index += 1;
    }

    if index == 0 || index >= chars.len() || chars[index] != ':' {
        return None;
    }
    index += 1;

    let mut seconds = 0u32;
    let mut digits = 0;
    while index < chars.len() && chars[index].is_ascii_digit() && digits < 2 {
        seconds = seconds * 10 + chars[index].to_digit(10)?;
        index += 1;
        digits += 1;
    }

    if digits != 2 || seconds > 59 {
        return None;
    }

    Some(minutes * 60 + seconds)
}

/// Membuang jam dari teks, supaya "Album 4:08" tidak terbaca sebagai album
/// bernama "Album 4:08" saat dipecah menurut titik pemisah.
fn strip_duration(text: &str) -> String {
    let chars: Vec<char> = text.chars().collect();

    for start in 0..chars.len() {
        if !chars[start].is_ascii_digit() {
            continue;
        }
        if read_clock(&chars[start..]).is_some() {
            let mut end = start;
            while end < chars.len() && (chars[end].is_ascii_digit() || chars[end] == ':') {
                end += 1;
            }
            let head: String = chars[..start].iter().collect();
            let tail: String = chars[end..].iter().collect();
            return format!("{head} {tail}");
        }
    }

    text.to_string()
}

/// Label jenis hasil ("Song", "Lagu", "Video") harus dibuang, karena yang
/// dibutuhkan cuma nama artis dan album.
fn split_credit(text: &str) -> (String, String) {
    let parts: Vec<&str> = text.split("•").map(str::trim).filter(|p| !p.is_empty()).collect();

    let mut cleaned: Vec<&str> = Vec::new();
    for part in parts {
        if is_kind_label(part) || is_noise(part) {
            continue;
        }
        if part.chars().all(|c| c.is_ascii_digit() || c == ':' || c == ' ') {
            continue;
        }
        cleaned.push(part);
    }

    let artist = cleaned.first().copied().unwrap_or("").to_string();
    let album = cleaned.get(1).copied().unwrap_or("").to_string();
    (artist, album)
}

/// Kolom ketiga hasil pencarian berisi "12M plays" atau "Jul 20" untuk episode.
/// Itu bukan bagian dari lagu, jadi harus dibuang.
fn is_noise(text: &str) -> bool {
    let lower = text.to_ascii_lowercase();
    if lower.contains("play") || lower.contains("view") || lower.contains("episode") {
        return true;
    }

    // Tanggal pendek seperti "Jul 20" atau "Nov 21, 2025"
    let mut parts = lower.split_whitespace();
    match (parts.next(), parts.next()) {
        (Some(month), Some(day)) => {
            const MONTHS: [&str; 12] = [
                "jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec",
            ];
            MONTHS.contains(&month) && day.trim_end_matches(',').chars().all(|c| c.is_ascii_digit())
        }
        _ => false,
    }
}

fn is_kind_label(text: &str) -> bool {
    matches!(
        text.to_ascii_lowercase().as_str(),
        "song" | "video" | "lagu" | "lagu video" | "album" | "artis" | "artist" | "ep" | "single"
    )
}

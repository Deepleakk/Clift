use serde_json::{json, Value};

/// Konteks klien yang dikirim ke InnerTube. Ini yang membuat YouTube menjawab
/// seperti kita pemutar musik, bukan browser biasa.
pub const WEB_REMIX: &str = "WEB_REMIX";

/// Parameter yang membatasi hasil pencarian ke lagu saja. Tanpa ini, YouTube
/// mengembalikan campuran album, video, dan podcast yang kolomnya berbeda-beda.
pub const SONGS_ONLY_PARAMS: &str = "EgWKAQIIAWoSEAUQCRAEEAMQChAQEBUQDhAR";
pub const WEB_REMIX_VERSION: &str = "1.20250101.01.00";

/// Body permintaan pencarian, siap dikirim sebagai JSON.
pub fn search_body(query: &str, language: &str, region: &str) -> Value {
    json!({
        "context": {
            "client": {
                "clientName": WEB_REMIX,
                "clientVersion": WEB_REMIX_VERSION,
                "hl": language,
                "gl": region,
            }
        },
        "query": query,
        "params": SONGS_ONLY_PARAMS,
    })
}

/// Body permintaan link audio untuk satu video.
pub fn player_body(video_id: &str, language: &str, region: &str) -> Value {
    json!({
        "context": {
            "client": {
                "clientName": WEB_REMIX,
                "clientVersion": WEB_REMIX_VERSION,
                "hl": language,
                "gl": region,
            }
        },
        "videoId": video_id,
        "contentCheckOk": true,
        "racyCheckOk": true,
    })
}

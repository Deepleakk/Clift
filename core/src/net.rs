//! Permintaan InnerTube langsung dari Rust.
//!
//! Tidak ada SDK, tidak ada wrapper: yang dipakai cuma klien HTTP dan
//! penyusun JSON. Tujuannya supaya seluruh jalur data bisa dibaca di satu
//! tempat, dan nanti bisa dipindah ke Android tanpa berubah.

use serde_json::Value;
use sha1::{Digest, Sha1};

use crate::request;

pub const MUSIC_ORIGIN: &str = "https://music.youtube.com";
const SEARCH_URL: &str = "https://music.youtube.com/youtubei/v1/search?prettyPrint=false";

/// Kesalahan yang bisa terjadi saat bicara dengan YouTube.
#[derive(Debug)]
pub enum NetError {
    Transport(String),
    Status(u16),
    Json(String),
}

impl std::fmt::Display for NetError {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        match self {
            Self::Transport(msg) => write!(f, "gagal menghubungi YouTube: {msg}"),
            Self::Status(code) => write!(f, "YouTube membalas HTTP {code}"),
            Self::Json(msg) => write!(f, "balasan bukan JSON: {msg}"),
        }
    }
}

impl std::error::Error for NetError {}

/// Mencari lagu dan mengembalikan JSON mentah dari YouTube.
///
/// Cookie opsional: tanpa cookie pencarian tetap jalan, hanya pemutaran yang
/// butuh akun (lihat docs/AUTH.md).
pub fn search_raw(query: &str, cookie: Option<&str>) -> Result<Value, NetError> {
    let body = request::search_body(query, "en", "US");
    let agent = ureq::AgentBuilder::new()
        .timeout(std::time::Duration::from_secs(30))
        .build();

    let mut call = agent
        .post(SEARCH_URL)
        .set("Content-Type", "application/json")
        .set("Origin", MUSIC_ORIGIN)
        .set("X-YouTube-Client-Name", "67")
        .set("X-YouTube-Client-Version", request::WEB_REMIX_VERSION)
        .set("Accept-Language", "en-US,en;q=0.9");

    if let Some(cookie) = cookie {
        call = call.set("Cookie", cookie);
        if let Some(auth) = sapisid_hash(cookie, MUSIC_ORIGIN) {
            call = call.set("Authorization", &auth);
        }
    }

    // ureq tanpa fitur "json" tidak punya send_json, jadi body disusun sebagai
    // string dan tipe isinya dinyatakan lewat header.
    let body = serde_json::to_string(&body).map_err(|err| NetError::Json(err.to_string()))?;
    let response = match call.set("Content-Type", "application/json").send_string(&body) {
        Ok(response) => response,
        Err(ureq::Error::Status(code, _)) => return Err(NetError::Status(code)),
        Err(ureq::Error::Transport(err)) => return Err(NetError::Transport(err.to_string())),
    };

    let text = response
        .into_string()
        .map_err(|err| NetError::Transport(err.to_string()))?;

    serde_json::from_str(&text).map_err(|err| NetError::Json(err.to_string()))
}

/// Header `SAPISIDHASH` yang dipakai akun Google untuk membuktikan identitas.
///
/// Bentuknya: `<detik>_<sha1 detik + " " + SAPISID + " " + origin>`.
pub fn sapisid_hash(cookie: &str, origin: &str) -> Option<String> {
    let sapisid = cookie_value(cookie, "SAPISID")
        .or_else(|| cookie_value(cookie, "__Secure-3PAPISID"))?;

    let seconds = std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .ok()?
        .as_secs();

    let mut hasher = Sha1::new();
    hasher.update(format!("{seconds} {sapisid} {origin}").as_bytes());
    let digest = hasher.finalize();
    let hex: String = digest.iter().map(|byte| format!("{byte:02x}")).collect();

    Some(format!("SAPISIDHASH {seconds}_{hex}"))
}

/// Mengambil satu nilai dari string cookie `nama=nilai; nama2=nilai2`.
pub fn cookie_value(cookie: &str, name: &str) -> Option<String> {
    cookie.split(';').find_map(|part| {
        let (key, value) = part.trim().split_once('=')?;
        (key == name && !value.is_empty()).then(|| value.to_string())
    })
}

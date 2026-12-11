//! Alat baris perintah kecil untuk mencoba mesin tanpa antarmuka.
//!
//!   kuretune-core parse berkas.json
//!
//! Berkasnya adalah respons mentah `youtubei/v1/search`. Cara mendapatkannya
//! ada di README bagian "Mengambil respons mentah".

use std::env;
use std::fs;
use std::process::ExitCode;

use kuretune_core::net;
use kuretune_core::{collect_tracks, Track};

fn main() -> ExitCode {
    let args: Vec<String> = env::args().skip(1).collect();

    match args.as_slice() {
        [command, query] if command == "search" => {
            let cookie = std::env::var("KURETUNE_COOKIE").ok();
            match net::search_raw(query, cookie.as_deref()) {
                Ok(value) => {
                    let tracks = collect_tracks(&value);
                    print_tracks(&tracks);
                    ExitCode::SUCCESS
                }
                Err(error) => {
                    eprintln!("pencarian gagal: {error}");
                    ExitCode::FAILURE
                }
            }
        }
        [command, path] if command == "parse" => match fs::read_to_string(path) {
            Ok(raw) => match serde_json::from_str(&raw) {
                Ok(value) => {
                    print_tracks(&collect_tracks(&value));
                    ExitCode::SUCCESS
                }
                Err(error) => {
                    eprintln!("JSON tidak valid: {error}");
                    ExitCode::FAILURE
                }
            },
            Err(error) => {
                eprintln!("Tidak bisa membaca {path}: {error}");
                ExitCode::FAILURE
            }
        },
        _ => {
            eprintln!("pakai:");
            eprintln!("  kuretune-core search \"<kata kunci>\"   cari langsung ke YouTube Music");
            eprintln!("  kuretune-core parse <berkas-json>      baca respons mentah dari berkas");
            ExitCode::FAILURE
        }
    }
}

fn print_tracks(tracks: &[Track]) {
    println!("{} lagu terbaca", tracks.len());
    for (index, track) in tracks.iter().enumerate() {
        println!(
            "{:>3}. {:<38} {:<24} {:<18} {}",
            index + 1,
            truncate(&track.title, 37),
            truncate(&track.artist, 23),
            truncate(&track.album, 17),
            track.duration_label()
        );
    }
}

fn truncate(text: &str, limit: usize) -> String {
    if text.chars().count() <= limit {
        return text.to_string();
    }
    let cut: String = text.chars().take(limit.saturating_sub(1)).collect();
    format!("{cut}…")
}

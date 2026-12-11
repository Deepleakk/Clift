//! Alat baris perintah kecil untuk mencoba mesin tanpa antarmuka.
//!
//!   clift-core parse berkas.json
//!
//! Berkasnya adalah respons mentah `youtubei/v1/search`. Cara mendapatkannya
//! ada di README bagian "Mengambil respons mentah".

use std::env;
use std::fs;
use std::process::ExitCode;

use clift_core::collect_tracks;

fn main() -> ExitCode {
    let args: Vec<String> = env::args().skip(1).collect();

    match args.as_slice() {
        [command, path] if command == "parse" => match fs::read_to_string(path) {
            Ok(raw) => match serde_json::from_str(&raw) {
                Ok(value) => {
                    let tracks = collect_tracks(&value);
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
            eprintln!("pakai: clift-core parse <berkas-json>");
            ExitCode::FAILURE
        }
    }
}

fn truncate(text: &str, limit: usize) -> String {
    if text.chars().count() <= limit {
        return text.to_string();
    }
    let cut: String = text.chars().take(limit.saturating_sub(1)).collect();
    format!("{cut}…")
}

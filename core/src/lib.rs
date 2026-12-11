//! Mesin Kurētune.
//!
//! Bagian ini sengaja dipisah dari antarmuka. Tugasnya cuma dua:
//! menerjemahkan respons YouTube Music menjadi daftar lagu yang rapi, dan
//! menyusun permintaan InnerTube. Tidak ada jaringan di sini, jadi semuanya
//! bisa diuji tanpa internet.

pub mod model;
pub mod net;
pub mod parse;
pub mod request;

pub use model::Track;
pub use parse::collect_tracks;

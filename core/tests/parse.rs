use kuretune_core::{collect_tracks, Track};
use serde_json::json;

fn sample() -> serde_json::Value {
    json!({
        "contents": {
            "tabbedSearchResultsRenderer": {
                "tabs": [ { "tabRenderer": { "content": { "sectionListRenderer": { "contents": [
                    { "musicShelfRenderer": { "contents": [
                        { "musicResponsiveListItemRenderer": {
                            "playlistItemData": { "videoId": "abc123" },
                            "flexColumns": [
                                { "musicResponsiveListItemFlexColumnRenderer": {
                                    "text": { "runs": [ { "text": "Get Lucky" } ] } } },
                                { "musicResponsiveListItemFlexColumnRenderer": {
                                    "text": { "simpleText": "Song • Daft Punk • Random Access Memories" } } },
                                { "musicResponsiveListItemFlexColumnRenderer": {
                                    "text": { "runs": [ { "text": "4:08" } ] } } }
                            ],
                            "thumbnail": { "musicThumbnailRenderer": { "thumbnail": { "thumbnails": [
                                { "url": "https://example.test/kecil.jpg", "width": 60 },
                                { "url": "https://example.test/besar.jpg", "width": 544 }
                            ] } } }
                        } },
                        { "musicResponsiveListItemRenderer": {
                            "overlay": { "musicItemThumbnailOverlayRenderer": { "content": {
                                "musicPlayButtonRenderer": { "playNavigationEndpoint": {
                                    "watchEndpoint": { "videoId": "def456" } } } } } },
                            "flexColumns": [
                                { "musicResponsiveListItemFlexColumnRenderer": {
                                    "text": { "runs": [ { "text": "Kopi Pagi" } ] } } },
                                { "musicResponsiveListItemFlexColumnRenderer": {
                                    "text": { "simpleText": "Lagu • Trio Selatan • Meja Kayu" } } },
                                { "musicResponsiveListItemFlexColumnRenderer": {
                                    "text": { "simpleText": "12:34" } } }
                            ]
                        } }
                    ] } }
                ] } } } } ]
            }
        }
    })
}

#[test]
fn membaca_dua_lagu_dari_pohon_bersarang() {
    let tracks = collect_tracks(&sample());
    assert_eq!(tracks.len(), 2, "harus menemukan dua item");

    assert_eq!(tracks[0].id, "abc123");
    assert_eq!(tracks[0].title, "Get Lucky");
    assert_eq!(tracks[0].artist, "Daft Punk");
    assert_eq!(tracks[0].album, "Random Access Memories");
    assert_eq!(tracks[0].duration_sec, 248);
    assert_eq!(tracks[0].duration_label(), "4:08");
    assert_eq!(
        tracks[0].thumbnail.as_deref(),
        Some("https://example.test/besar.jpg")
    );
}

#[test]
fn label_jenis_hasil_tidak_ikut_jadi_artis() {
    let tracks = collect_tracks(&sample());
    assert_eq!(tracks[1].id, "def456");
    assert_eq!(tracks[1].artist, "Trio Selatan");
    assert_eq!(tracks[1].album, "Meja Kayu");
    assert_eq!(tracks[1].duration_sec, 754);
}

#[test]
fn ukuran_durasi_dan_thumbnail_aman_saat_kosong() {
    let track = Track::new("x", "tanpa apa-apa");
    assert_eq!(track.duration_label(), "0:00");
    assert_eq!(track.artist, "");
    assert_eq!(track.thumbnail, None);
}

#[test]
fn pohon_kosong_tidak_panik() {
    assert!(collect_tracks(&json!({})).is_empty());
    assert!(collect_tracks(&json!({ "contents": [] })).is_empty());
    assert!(collect_tracks(&json!(null)).is_empty());
}

/// Bentuk yang dipakai YouTube saat pencarian dibatasi ke lagu:
/// judul, "Artis • Album • 3:58", lalu jumlah penonton.
#[test]
fn kolom_lagu_dengan_tiga_bagian() {
    let payload = json!({
        "contents": [{ "musicShelfRenderer": { "contents": [
            { "musicResponsiveListItemRenderer": {
                "playlistItemData": { "videoId": "song1" },
                "flexColumns": [
                    { "musicResponsiveListItemFlexColumnRenderer": {
                        "text": { "runs": [ { "text": "Da Funk" } ] } } },
                    { "musicResponsiveListItemFlexColumnRenderer": {
                        "text": { "simpleText": "Daft Punk • Homework • 5:29" } } },
                    { "musicResponsiveListItemFlexColumnRenderer": {
                        "text": { "simpleText": "47M plays" } } }
                ]
            } }
        ] } }]
    });

    let tracks = collect_tracks(&payload);
    assert_eq!(tracks.len(), 1);
    assert_eq!(tracks[0].artist, "Daft Punk");
    assert_eq!(tracks[0].album, "Homework");
    assert_eq!(tracks[0].duration_sec, 329);
    assert_eq!(tracks[0].duration_label(), "5:29");
}

#[test]
fn jumlah_penonton_dan_tanggal_tidak_jadi_artis() {
    let payload = json!({
        "contents": [{ "musicShelfRenderer": { "contents": [
            { "musicResponsiveListItemRenderer": {
                "playlistItemData": { "videoId": "a" },
                "flexColumns": [
                    { "musicResponsiveListItemFlexColumnRenderer": {
                        "text": { "simpleText": "Lagu Tanpa Artis" } } },
                    { "musicResponsiveListItemFlexColumnRenderer": {
                        "text": { "simpleText": "4:05" } } },
                    { "musicResponsiveListItemFlexColumnRenderer": {
                        "text": { "simpleText": "12M plays" } } }
                ]
            } },
            { "musicResponsiveListItemRenderer": {
                "playlistItemData": { "videoId": "b" },
                "flexColumns": [
                    { "musicResponsiveListItemFlexColumnRenderer": {
                        "text": { "simpleText": "Episode Podcast" } } },
                    { "musicResponsiveListItemFlexColumnRenderer": {
                        "text": { "simpleText": "Nov 21, 2025" } } }
                ]
            } }
        ] } }]
    });

    let tracks = collect_tracks(&payload);
    assert_eq!(tracks[0].artist, "");
    assert_eq!(tracks[0].album, "");
    assert_eq!(tracks[0].duration_sec, 245);
    assert_eq!(tracks[1].artist, "");
    assert_eq!(tracks[1].album, "");
}

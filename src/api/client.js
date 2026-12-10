// Satu-satunya pintu keluar ke jaringan. Di mode browser, request lewat server
// lokal (server/proxy.mjs) karena music.youtube.com memblokir CORS. Nanti di
// Capacitor, ganti isi file ini dengan CapacitorHttp dan UI tidak perlu diubah.
const BASE = "http://127.0.0.1:5174";

export async function searchTracks(query) {
  const url = `${BASE}/api/search?q=${encodeURIComponent(query)}`;
  const response = await fetch(url, { headers: { accept: "application/json" } });
  if (!response.ok) throw new Error(`API membalas ${response.status}`);
  const data = await response.json();
  if (data.error) throw new Error(data.error);
  return data.tracks ?? [];
}

export async function apiAlive() {
  try {
    const response = await fetch(`${BASE}/health`, { headers: { accept: "application/json" } });
    return response.ok;
  } catch {
    return false;
  }
}

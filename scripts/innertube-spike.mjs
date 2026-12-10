// Spike: can we search YouTube Music and get a real audio stream URL
// without any API key, cookie, or Android SDK? Run: node scripts/innertube-spike.mjs
const YTM = "https://music.youtube.com/youtubei/v1";

const CLIENTS = {
  IOS: {
    name: "IOS", num: "5", version: "19.45.4",
    ua: "com.google.ios.youtube/19.45.4 (iPhone16,2; U; CPU iOS 18_1_0 like Mac OS X;)",
    ctx: { deviceModel: "iPhone16,2", osName: "iPhone", osVersion: "18.1.0.22B83" },
  },
  ANDROID_VR: {
    name: "ANDROID_VR", num: "28", version: "1.60.19",
    ua: "com.google.android.apps.youtube.vr.oculus/1.60.19 (Linux; U; Android 12L; eureka-user Build/SQ3A.220605.009.A1) gzip",
    ctx: { deviceMake: "Oculus", deviceModel: "Quest 3", osName: "Android", osVersion: "12L" },
  },
  TVHTML5: {
    name: "TVHTML5", num: "7", version: "7.20250101.10.00",
    ua: "Mozilla/5.0 (ChromiumStylePlatform) Cobalt/Version",
    ctx: {},
  },
  WEB_REMIX: { name: "WEB_REMIX", num: "67", version: "1.20250101.01.00", ua: null, ctx: {} },
};

function body(client, extra) {
  return JSON.stringify({
    context: {
      client: {
        clientName: client.name,
        clientVersion: client.version,
        hl: "en",
        gl: "US",
        ...client.ctx,
      },
    },
    ...extra,
  });
}

async function post(path, client, payload) {
  const headers = {
    "Content-Type": "application/json",
    "X-YouTube-Client-Name": client.num,
    "X-YouTube-Client-Version": client.version,
    Origin: "https://music.youtube.com",
  };
  if (client.ua) headers["User-Agent"] = client.ua;
  const res = await fetch(`${YTM}/${path}?prettyPrint=false`, {
    method: "POST", headers, body: payload,
  });
  return { status: res.status, json: await res.json() };
}

function findVideoId(node) {
  if (!node || typeof node !== "object") return null;
  if (node.videoId) return node.videoId;
  for (const v of Object.values(node)) {
    const hit = findVideoId(v);
    if (hit) return hit;
  }
  return null;
}

const query = process.argv[2] || "get lucky daft punk";
console.log(`search: ${JSON.stringify(query)}`);

const search = await post("search", CLIENTS.WEB_REMIX, body(CLIENTS.WEB_REMIX, { query }));
if (search.status !== 200) throw new Error(`search HTTP ${search.status}`);
const videoId = findVideoId(search.json);
console.log("videoId:", videoId);
if (!videoId) throw new Error("no videoId in search response");

for (const [label, client] of Object.entries(CLIENTS)) {
  let result;
  try {
    result = await post("player", client, body(client, {
      videoId, contentCheckOk: true, racyCheckOk: true,
    }));
  } catch (e) {
    console.log(`${label}: request failed (${e.message})`);
    continue;
  }
  const d = result.json;
  if (result.status !== 200) { console.log(`${label}: HTTP ${result.status}`); continue; }
  const status = d.playabilityStatus?.status;
  const formats = d.streamingData?.adaptiveFormats?.filter((f) =>
    (f.mimeType || "").startsWith("audio/")) || [];
  const withUrl = formats.filter((f) => f.url);
  console.log(`${label}: playability=${status} audioFormats=${formats.length} directUrl=${withUrl.length}`);
  if (!withUrl.length) continue;

  const best = withUrl.sort((a, b) => (b.bitrate || 0) - (a.bitrate || 0))[0];
  const hasN = new URL(best.url).searchParams.has("n");
  console.log(`  best: ${best.mimeType} ${Math.round(best.bitrate / 1000)}kbps itag=${best.itag} needsN=${hasN}`);
  console.log(`  url:  ${best.url.slice(0, 90)}...`);

  const probe = await fetch(best.url, { headers: { Range: "bytes=0-1023" } });
  console.log(`  GET stream -> HTTP ${probe.status} ${probe.headers.get("content-type")} len=${probe.headers.get("content-length")}`);
  if (probe.status === 200 || probe.status === 206) {
    const buf = Buffer.from(await probe.arrayBuffer());
    console.log(`  first bytes: ${buf.subarray(0, 12).toString("hex")}`);
    console.log(`RESULT: OK via ${label} — stream is playable without cookies.`);
    process.exit(0);
  }
}

console.log("RESULT: FAILED — no client returned a playable direct stream URL.");
process.exit(1);

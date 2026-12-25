// Lưu toàn bộ ứng dụng vào máy để bé chơi được khi mất mạng.
// Mỗi lần đổi hình, tiếng hoặc từ vựng: tăng số ở CACHE để máy của bé tải bản mới.
self.window = self;
importScripts("js/data.js", "js/extra-data.js", "js/class-data.js");

const CACHE = "bibo-15";
const D = self.BIBO_DATA, X = self.BIBO_EXTRA, U = self.BIBO_CLASS.units;
const words = D.topics.flatMap(t => t.lessons.flat());
const FILES = [
  "./", "index.html", "manifest.webmanifest", "css/style.css", "css/class.css",
  ...["data", "extra-data", "class-data", "story-data", "shapes", "progress", "pet", "sound", "voice", "ui", "cast", "guide", "kids", "path", "play", "yard", "village", "house", "market", "rice", "games", "class", "class-games", "class-talk", "hero", "sky", "hands", "stories", "journey", "ai", "report", "parents", "me", "app"].map(f => `js/${f}.js`),
  ...["grandstander", "andika", "andika-bold"].map(f => `fonts/${f}.woff2`),
  ...["star", "book", "basket", "home", "gift", "rice", "learn", "shop", "torch", "story", "flag", "heart", "replay", "games", "pencil", "paint", "maze", "song", "market", "meadow", "point", "school", "cards", "quiz", "connect", "memory", "missing", "spell", "search", "mindmap", "fish", "sentence", "threerow", "guess", "million", "talk", "monster", "stage", "ear", "eye", "speech", "lock", "mic", "kids", "turtle"].map(f => `img/ui-${f}.webp`),
  ...["bed", "toilet", "bath", "soap", "sponge", "lamp", "bubbles", "paper", "bowl", "plant", "window", "mirror", "zzz", "pan"].map(f => `img/pet-${f}.webp`),
  "img/icon-192.png",
  ...new Set([...words, ...X.treasures, ...X.market].map(w => w.id).concat(X.letters.map(l => l.pic), X.songs.flatMap(s => s.cast), U.flatMap(u => [...u.words.map(w => w.id), ...u.talks.flatMap(t => [t.p, ...t.lines.flatMap(l => l.p)])])).map(id => `img/${id}.webp`)),
];

// Tiếng được tải gộp trong audio/pack.json và audio/pack-class.json (base64) rồi bung ra từng file. Không tải lẻ từng mp3,
// vì trình tải như IDM sẽ chặn lại, bật hàng trăm hộp tải và trả về file rỗng.
async function unpackAudio(cache) {
  await Promise.all(["pack", "pack-class"].map(name => unpack(cache, name)));
}
async function unpack(cache, file) {
  const res = await fetch(`audio/${file}.json`, { cache: "no-cache" });
  if (res.status !== 200) throw new Error(`Không tải được audio/${file}.json`);
  for (const [name, b64] of Object.entries(await res.json())) {
    const bytes = Uint8Array.from(atob(b64), c => c.charCodeAt(0));
    await cache.put(`audio/${name}.mp3`, new Response(bytes, { headers: { "Content-Type": "audio/mpeg", "Content-Length": String(bytes.length) } }));
  }
}

// Danh sách có một mục trùng là addAll từ chối tất cả, nên phải bỏ trùng.
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.all([c.addAll([...new Set(FILES)].map(f => new Request(f, { cache: "reload" }))), unpackAudio(c)])).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith("bibo-") && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Safari xin tiếng theo từng khúc (Range), nên phải tự cắt từ bản đã lưu.
async function part(res, range) {
  const buf = await res.arrayBuffer();
  const m = /bytes=(\d+)-(\d*)/.exec(range);
  const from = m ? +m[1] : 0, to = m && m[2] ? Math.min(+m[2], buf.byteLength - 1) : buf.byteLength - 1;
  return new Response(buf.slice(from, to + 1), {
    status: 206,
    headers: {
      "Content-Type": res.headers.get("Content-Type") || "audio/mpeg",
      "Content-Range": `bytes ${from}-${to}/${buf.byteLength}`,
      "Content-Length": String(to - from + 1), "Accept-Ranges": "bytes",
    },
  });
}

self.addEventListener("fetch", e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const hit = await cache.match(url.pathname, { ignoreSearch: true });
    const range = req.headers.get("range");
    if (hit && range) return part(hit, range);
    if (/\.(mp3|webp|woff2|png)$/.test(url.pathname)) return hit || fetch(req);
    // Mã nguồn: ưu tiên bản mới, mất mạng thì dùng bản đã lưu.
    try {
      const fresh = await fetch(req, { cache: "no-cache" });
      if (fresh.ok) cache.put(url.pathname, fresh.clone());
      return fresh;
    } catch (err) {
      if (hit) return hit;
      throw err;
    }
  })());
});

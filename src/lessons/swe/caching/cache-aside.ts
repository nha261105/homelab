import type { Lesson } from "../../../lib/types";

export const lesson: Lesson = {
  track: "swe",
  topic: "caching",
  slug: "cache-aside",
  title: { vi: "Cache-aside", en: "Cache-aside" },
  added: "2026-11-29",
  summary: {
    vi: "Đọc giá sku42 ba lần qua cache-aside để giảm truy vấn xuống database.",
    en: "Read sku42's price three times with cache-aside to cut database queries.",
  },
  level: "medium",
  minutes: 8,
  time: "1 DB read",
  memory: "O(keys) RAM",
  goal: {
    vi: "3 lượt gọi <code>price(\"sku42\")</code> chỉ chạm DB <b>1 lần</b>.",
    en: "3 calls to <code>price(\"sku42\")</code> hit the DB <b>once</b>.",
  },
  codeLang: "TypeScript",
  code: [
    'const db = new Map([["sku42", 120]]);',
    'const cache = new Map&lt;string, number&gt;();',
    'let reads = 0;',
    '',
    'function price(key: string) {',
    '  if (cache.has(key)) return ["HIT", cache.get(key)!];',
    '  const value = db.get(key)!;',
    '  reads++;',
    '  cache.set(key, value);',
    '  return ["MISS", value];',
    '}',
    '',
    'for (let k = 0; k &lt; 3; k++) console.log(...price("sku42"), reads);',
  ],
  watch: [
    { key: "req", label: { vi: "Lượt gọi", en: "Request" } },
    { key: "cache", label: "cache" },
    { key: "reads", label: "reads" },
    { key: "res", label: { vi: "Kết quả", en: "Result" } },
  ],
  practice: [
    {
      src: "Azure",
      name: "Cache-Aside Pattern",
      lv: "★☆☆",
      url: "https://learn.microsoft.com/en-us/azure/architecture/patterns/cache-aside",
    },
    {
      src: "Redis",
      name: "How to use Redis for Query Caching",
      lv: "★★☆",
      url: "https://redis.io/tutorials/howtos/solutions/microservices/caching/",
    },
  ],
  sceneOptions: { unit: 62 },
  legend: [
    { cls: "acc", label: { vi: "đang gọi", en: "active" } },
    { cls: "tle", label: { vi: "cache miss", en: "cache miss" } },
    { cls: "ac", label: { vi: "cache hit / đã nạp", en: "cache hit / filled" } },
    { cls: "dim", label: { vi: "không chạm DB", en: "DB idle" } },
  ],
  entrance: ["client", "app", "cache", "db"],
  steps: [
    {
      title: { vi: "DB có giá, Cache rỗng", en: "DB ready, cache empty" },
      kind: "problem",
      body: {
        vi: "Database giữ <code>sku42 = 120</code>, còn <code>cache</code> khởi đầu rỗng <code>{}</code> và <code>reads = 0</code>. Client chuẩn bị gọi <code>price(\"sku42\")</code> 3 lần — nếu hỏi thẳng DB cả 3 lượt sẽ tốn 3 truy vấn.",
        en: "The database holds <code>sku42 = 120</code>, while <code>cache</code> starts empty <code>{}</code> and <code>reads = 0</code>. The client will call <code>price(\"sku42\")</code> 3 times — hitting the DB every time would cost 3 queries.",
      },
      lines: [1, 2, 3],
      watch: { req: "0 / 3", cache: "{ }", reads: 0, res: "—" },
      verdict: "run",
      fit: "all",
      scene: {
        cache: { text: "{ }", sub: "Map (RAM)" },
        db: { text: "sku42: 120", sub: "reads: 0" },
        pkt: { text: "GET sku42", o: 0 },
      },
    },
    {
      title: { vi: "Lượt 1 gặp Cache Miss", en: "First read misses cache" },
      kind: "concept",
      note: {
        vi: "Trong Cache-aside, App luôn đứng giữa: tự hỏi Cache trước rồi mới gọi DB khi cần.",
        en: "In cache-aside, the app sits in the middle: it checks the cache first and only queries the DB on a miss.",
      },
      body: {
        vi: "Ở vòng lặp đầu (<code>k = 0</code>), hàm <code>price</code> kiểm tra <code>cache.has(\"sku42\")</code>. Vì cache đang rỗng nên trả về <code>false</code> (Cache Miss) — App buộc phải chuyển sang đọc Database.",
        en: "On the first call (<code>k = 0</code>), <code>price</code> checks <code>cache.has(\"sku42\")</code>. Since the cache is empty, it misses — the app now has to fall back to the database.",
      },
      lines: [5, 6, 13],
      watch: { req: "#1 (k=0)", cache: "{ }", reads: 0, res: "MISS" },
      verdict: "run",
      fit: "all",
      scene: {
        client: { cls: "is-active" },
        app: { cls: "is-active" },
        cache: { cls: "is-warn", text: "{ }", sub: "MISS", delay: 420, fx: "shake" },
        db: { text: "sku42: 120", sub: "reads: 0", o: 0.72 },
        c2a: { p: 1, from: { p: 0 }, dur: 380, ease: "out" },
        a2c: { p: 1, from: { p: 0 }, delay: 160, dur: 380, ease: "out" },
        c2app: { p: 1, from: { p: 0 }, delay: 440, dur: 380, cls: "v-lt", ease: "out" },
        pkt: { follow: "c2app", at: 0.55, from: { at: 0.15, o: 0 }, text: "MISS", cls: "is-warn", o: 1, delay: 440, dur: 420, ease: "back" },
      },
    },
    {
      title: { vi: "Đọc DB một lần", en: "Read DB once" },
      kind: "step",
      body: {
        vi: "Vì miss, App chạy xuống <code>db.get(\"sku42\")</code> lấy giá <code>120</code> và tăng biến đếm <code>reads</code> từ <code>0</code> lên <code>1</code>.",
        en: "After the miss, the app calls <code>db.get(\"sku42\")</code> to fetch <code>120</code> and increments <code>reads</code> from <code>0</code> to <code>1</code>.",
      },
      lines: [7, 8],
      watch: { req: "#1 (k=0)", cache: "{ }", reads: 1, res: "120 (DB)" },
      verdict: "run",
      fit: "all",
      scene: {
        app: { cls: "is-active" },
        cache: { text: "{ }", sub: "MISS", o: 0.65 },
        db: { cls: "is-active", text: "sku42: 120", sub: "reads: 1", delay: 260, fx: { type: "hop", amp: 0.2 } },
        a2db: { p: 1, from: { p: 0 }, dur: 380, ease: "out" },
        db2a: { p: 1, from: { p: 0 }, delay: 320, dur: 380, cls: "v-eq", ease: "out" },
        pkt: { follow: "db2a", at: 0.55, from: { at: 0.15, o: 0 }, text: "120", cls: "is-active", o: 1, delay: 320, dur: 420, ease: "back" },
      },
    },
    {
      title: { vi: "Nạp Cache, trả Client", en: "Fill cache, reply client" },
      kind: "step",
      body: {
        vi: "Trước khi trả <code>[\"MISS\", 120]</code> về Client, App gọi <code>cache.set(\"sku42\", 120)</code> để ghi lại vào RAM cho những lượt đọc kế tiếp.",
        en: "Before returning <code>[\"MISS\", 120]</code> to the client, the app runs <code>cache.set(\"sku42\", 120)</code> so future reads stay in memory.",
      },
      lines: [9, 10],
      watch: { req: "#1 (k=0)", cache: "sku42: 120", reads: 1, res: "MISS → 120" },
      verdict: "run",
      fit: "all",
      scene: {
        client: { cls: "is-good", delay: 520 },
        app: { cls: "is-active" },
        cache: { cls: "is-good", text: "sku42: 120", sub: "Cached ✓", delay: 220, fx: { type: "squash", amp: 0.18 } },
        db: { text: "sku42: 120", sub: "reads: 1", o: 0.72 },
        a2c: { p: 1, from: { p: 0 }, dur: 380, cls: "v-eq", ease: "out" },
        a2cl: { p: 1, from: { p: 0 }, delay: 380, dur: 400, cls: "v-eq", ease: "out" },
        pkt: { follow: "a2c", at: 0.55, from: { at: 0.15, o: 0 }, text: "SET 120", cls: "is-good", o: 1, delay: 120, dur: 380, ease: "out" },
      },
    },
    {
      title: { vi: "Hai lượt sau Cache Hit", en: "Next two reads hit" },
      kind: "answer",
      body: {
        vi: "Ở hai lượt sau (<code>k = 1, 2</code>), <code>cache.has(\"sku42\")</code> trả <code>true</code> và thoát ngay tại dòng 6. App trả <code>[\"HIT\", 120]</code> mà không chạm DB — <code>reads</code> giữ nguyên ở <code>1</code>.",
        en: "On calls 2 and 3 (<code>k = 1, 2</code>), <code>cache.has(\"sku42\")</code> is <code>true</code> and returns at line 6. The app serves <code>[\"HIT\", 120]</code> without touching the DB — <code>reads</code> stays <code>1</code>.",
      },
      lines: [6, 13],
      watch: { req: "#2, #3", cache: "sku42: 120", reads: 1, res: "HIT × 2" },
      verdict: "ac",
      fit: "all",
      scene: {
        client: { cls: "is-good" },
        app: { cls: "is-good" },
        cache: { cls: "is-good", text: "sku42: 120", sub: "HIT × 2", fx: { type: "hop", amp: 0.24, delay: 300 } },
        db: { cls: "is-out", text: "sku42: 120", sub: "reads: 1 (idle)", o: 0.55 },
        c2a: { p: 1, from: { p: 0 }, dur: 340, cls: "v-eq", ease: "out" },
        a2c: { p: 1, from: { p: 0 }, delay: 140, dur: 340, cls: "v-eq", ease: "out" },
        c2app: { p: 1, from: { p: 0 }, delay: 300, dur: 340, cls: "v-eq", ease: "out" },
        a2cl: { p: 1, from: { p: 0 }, delay: 460, dur: 340, cls: "v-eq", ease: "out" },
        pkt: { follow: "c2app", at: 0.55, from: { at: 0.15, o: 0 }, text: "HIT: 120", cls: "is-good", o: 1, delay: 300, dur: 420, ease: "back" },
      },
    },
    {
      title: { vi: "Nạp lười, một DB read", en: "Lazy load, one DB read" },
      kind: "recap",
      note: {
        vi: "Cache chỉ nạp dữ liệu thực sự được hỏi, nhưng phải xóa key (invalidate) hoặc đặt TTL khi giá trong DB thay đổi.",
        en: "The cache only loads keys that are actually requested, so remember to delete the key or set a TTL whenever the DB updates.",
      },
      body: {
        vi: "Nhờ nạp lười (lazy loading), 3 lượt đọc chỉ tốn <b>1</b> truy vấn DB. Nếu giá đổi, hãy xóa key hoặc để TTL hết hạn; lần đọc kế tiếp sẽ miss và nạp lại dữ liệu.",
        en: "With lazy loading, 3 reads cost only <b>1</b> DB query. If the price changes, delete its key or let its TTL expire; the next read will miss and reload the value.",
      },
      lines: [6, 7, 9],
      watch: { req: "3 / 3", cache: "sku42: 120", reads: 1, res: "1 DB read" },
      verdict: "ac",
      fit: "all",
      scene: {
        client: { cls: "is-good" },
        app: { cls: "is-good" },
        cache: { cls: "is-good", text: "sku42: 120", sub: "lazy loaded", bob: 0.04 },
        db: { cls: "", text: "sku42: 120", sub: "reads: 1" },
        a2c: { p: 1, cls: "v-eq" },
        c2app: { p: 1, cls: "v-eq" },
        pkt: { text: "HIT: 120", o: 0 },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("client", { shape: shapes.browser({ title: "CLIENT", label: 'price("sku42")', sub: "3 requests", w: 144, h: 72 }), x: -3.85, y: 2.35, shadow: true });
  scene.add("app", { shape: shapes.server({ title: "APP", label: "price(key)", sub: "Cache-aside", w: 152, h: 68 }), x: 0, y: 2.35, shadow: true });
  scene.add("cache", { shape: shapes.cache({ title: "CACHE", label: "{ }", sub: "Map (RAM)", w: 162, h: 68 }), x: 3.85, y: 0, shadow: true });
  scene.add("db", { shape: shapes.db({ title: "DATABASE", label: "sku42: 120", sub: "reads: 0", w: 136, h: 86 }), x: 3.85, y: 5.1, shadow: true });
  scene.add("pkt", { shape: shapes.packet({ text: "GET sku42", icon: "zap" }), x: -3.85, y: 2.35, o: 0, at: 0.5 });

  scene.link("c2a", { from: "client", to: "app", anchor: "center", arrow: true, bend: 0.14 });
  scene.link("a2cl", { from: "app", to: "client", anchor: "center", arrow: true, bend: 0.24 });
  scene.link("a2c", { from: "app", to: "cache", anchor: "center", arrow: true, bend: -0.16 });
  scene.link("c2app", { from: "cache", to: "app", anchor: "center", arrow: true, bend: -0.22 });
  scene.link("a2db", { from: "app", to: "db", anchor: "center", arrow: true, bend: 0.16 });
  scene.link("db2a", { from: "db", to: "app", anchor: "center", arrow: true, bend: 0.22 });
}

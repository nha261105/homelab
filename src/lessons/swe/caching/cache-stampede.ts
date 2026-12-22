import type { Lesson } from "../../../lib/types";

export const lesson: Lesson = {
  track: "swe", topic: "caching", slug: "cache-stampede",
  title: { vi: "Cache Stampede khi nhiều request cùng miss", en: "Cache stampedes" },
  added: "2026-11-29",
  summary: { vi: "Tám request cùng thấy một key hết hạn. Chúng đến trước khi DB trả lượt đầu.", en: "Eight requests see the same expired key before the first database result arrives." },
  level: "medium", minutes: 8, time: "Cache", memory: "Singleflight",
  goal: { vi: "Đối chiếu <code>1 DB read</code>.", en: "Verify <code>1 DB read</code>." },
  codeLang: "TypeScript",
  code: [
    "let reads = 0, pending: Promise&lt;number&gt; | undefined;",
    "const db = async () =&gt; { reads++; await new Promise(r=&gt;setTimeout(r,5)); return 120; };",
    "const burst = (fn: () =&gt; Promise&lt;number&gt;) =&gt; Promise.all(Array.from({length:8},fn));",
    "await burst(db);",
    "console.log(reads);",
    "reads=0;",
    "const read = () =&gt; pending ??= db().finally(()=&gt;{pending=undefined;});",
    "await burst(read);",
    "console.log(reads);",
  ],
  watch: [{ key: "state", label: { vi: "Đang xét", en: "In focus" } }],
  practice: [
    { src: "Azure", name: "Cache-Aside Pattern", lv: "★☆☆", url: "https://learn.microsoft.com/en-us/azure/architecture/patterns/cache-aside" },
  ],
  sceneOptions: { unit: 62 },
  entrance: ["client", "app", "appState", "cache", "db"],
  legend: [
    { cls: "acc", label: { vi: "đang xử lý", en: "in flight" } },
    { cls: "wa", label: { vi: "key đã hết hạn", en: "expired key" } },
    { cls: "ac", label: { vi: "một lượt DB", en: "one DB read" } },
  ],
  steps: [
    {
      title: { vi: "Quan sát burst khi hết hạn", en: "Observe a burst at expiry" }, kind: "problem",
      body: { vi: "Tám request cùng thấy một key hết hạn. Chúng đến trước khi DB trả lượt đầu.", en: "Eight requests see the same expired key before the first database result arrives." },
      lines: [1], watch: { state: "8 Requests" }, verdict: "run", fit: "all",
      scene: {
        client: { cls: "is-active" },
        app: { cls: "is-active" },
        appState: { text: "read started" },
        cache: { cls: "is-warn" },
        db: { cls: "is-active", sub: "reads: 1 pending" },
        incoming: { p: 1, from: { p: 0 }, dur: 280 },
        checkCache: { p: 1, from: { p: 0 }, delay: 300, dur: 280 },
        cacheMiss: { p: 1, from: { p: 0 }, delay: 680, dur: 280 },
        dbRead: { p: 1, from: { p: 0 }, delay: 980, dur: 280 },
        requestPacket: { follow: "incoming", at: 0.95, from: { at: 0.14, o: 1 }, dur: 300, o: 0 },
        keyPacket: { follow: "checkCache", at: 0.95, from: { at: 0.14, o: 1 }, delay: 300, dur: 300, o: 0 },
        missPacket: { follow: "cacheMiss", at: 0.55, from: { at: 0.14, o: 0 }, delay: 680, dur: 300, o: 1, cls: "is-warn" },
        loadPacket: { follow: "dbRead", at: 0.55, from: { at: 0.14, o: 0 }, delay: 980, dur: 240, o: 1 },
      },
    },
    {
      title: { vi: "Mỗi lượt tự đọc DB", en: "Let every request load independently" }, kind: "concept",
      body: { vi: "Nếu từng request tự tải, counter tăng lên 8 dù tất cả đọc cùng dữ liệu.", en: "If each request loads independently, the counter reaches 8 even though they need the same data." },
      lines: [3], watch: { state: "8 DB reads" }, verdict: "run", fit: "all",
      scene: {
        client: { cls: "is-active" },
        app: { cls: "is-active" },
        appState: { text: "8 independent reads" },
        cache: { cls: "is-warn" },
        db: { cls: "is-warn", sub: "reads: 8" },
        incoming: { p: 1 },
        checkCache: { p: 1 },
        cacheMiss: { p: 1 },
        dbRead: { p: 1 },
        requestPacket: { follow: "incoming", at: 0.95, from: { at: 0.14, o: 1 }, dur: 300, o: 0 },
        missPacket: { follow: "cacheMiss", at: 0.55, from: { at: 0.14, o: 0 }, delay: 380, dur: 300, o: 1, cls: "is-warn" },
        burstReadPacket: { follow: "dbRead", at: 0.55, from: { at: 0.14, o: 0 }, delay: 760, dur: 300, o: 1, cls: "is-warn" },
      },
    },
    {
      title: { vi: "Gộp lượt tải cùng key", en: "Coalesce one key's loads" }, kind: "step",
      body: { vi: "Request đầu tạo Promise. Các request sau nhận lại Promise đang chạy.", en: "The first request creates a promise. Following requests reuse that pending promise." },
      lines: [5], watch: { state: "Shared promise" }, verdict: "run", fit: "all",
      scene: {
        client: { cls: "is-active" },
        app: { cls: "is-active" },
        appState: { text: "one pending Promise" },
        cache: { cls: "is-warn" },
        db: { cls: "is-active", sub: "reads: 1 pending" },
        incoming: { p: 1 },
        checkCache: { p: 1 },
        cacheMiss: { p: 1 },
        dbRead: { p: 1 },
        requestPacket: { follow: "incoming", at: 0.95, from: { at: 0.14, o: 1 }, dur: 300, o: 0 },
        missPacket: { follow: "cacheMiss", at: 0.55, from: { at: 0.14, o: 0 }, delay: 380, dur: 300, o: 1, cls: "is-warn" },
        loadPacket: { follow: "dbRead", at: 0.55, from: { at: 0.14, o: 0 }, delay: 760, dur: 300, o: 1 },
      },
    },
    {
      title: { vi: "Đo số lượt DB", en: "Measure database reads" }, kind: "answer",
      body: { vi: "Chạy burst lần hai. Tám lượt chờ cùng kết quả còn DB được gọi đúng một lần.", en: "Run the second burst. All eight share the result and the database runs once." },
      lines: [8], watch: { state: "1 DB read" }, verdict: "ac", fit: "all",
      scene: {
        client: { cls: "is-good" },
        app: { cls: "is-good" },
        appState: { text: "shared result ×8" },
        cache: { cls: "is-warn" },
        db: { cls: "is-good", sub: "reads: 1 · done" },
        incoming: { p: 1 },
        checkCache: { p: 1 },
        cacheMiss: { p: 1 },
        dbRead: { p: 1 },
        dbReturn: { p: 1, from: { p: 0 }, dur: 280 },
        deliver: { p: 1, from: { p: 0 }, delay: 380, dur: 280 },
        rowPacket: { follow: "dbReturn", at: 0.55, from: { at: 0.14, o: 0 }, dur: 300, o: 1, cls: "is-good" },
        replyPacket: { follow: "deliver", at: 0.55, from: { at: 0.14, o: 0 }, delay: 380, dur: 300, o: 1, cls: "is-good" },
      },
    },
    {
      title: { vi: "Thêm khóa và lỗi vào thử nghiệm", en: "Test multiple keys and failures" }, kind: "recap",
      body: { vi: "Demo dùng một key. Với nhiều key, lưu Promise theo key và xóa khi hoàn tất hoặc lỗi để lượt sau có thể thử lại.", en: "The demo uses one key. With several keys, store promises by key and remove them after success or failure so a later request can retry." },
      lines: [9], watch: { state: "Per key" }, verdict: "ac", fit: "all",
      scene: {
        client: { cls: "is-good" },
        app: { cls: "is-good" },
        appState: { text: "Map[key] · finally clears" },
        cache: { cls: "is-warn" },
        db: { cls: "is-good", sub: "1 read / key" },
        incoming: { p: 1 },
        checkCache: { p: 1 },
        cacheMiss: { p: 1 },
        dbRead: { p: 1 },
        dbReturn: { p: 1 },
        deliver: { p: 1, from: { p: 0 }, delay: 380, dur: 280 },
        rowPacket: { follow: "dbReturn", at: 0.55, from: { at: 0.14, o: 0 }, dur: 300, o: 1, cls: "is-good" },
        replyPacket: { follow: "deliver", at: 0.55, from: { at: 0.14, o: 0 }, delay: 380, dur: 300, o: 1, cls: "is-good" },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("client", { shape: shapes.browser({ w: 142, label: "GET key42", sub: "8 requests" }), x: -4.45, y: 0, shadow: true });
  scene.add("app", { shape: shapes.server({ w: 144, label: "read(key)" }), x: 0, y: 0, shadow: true });
  scene.add("appState", { shape: shapes.pill({ text: "async loader", h: 20 }), x: 0, y: -3.2 });
  scene.add("cache", { shape: shapes.cache({ w: 144, label: "key42", sub: "TTL: expired" }), x: 4.5, y: 0, shadow: true });
  scene.add("db", { shape: shapes.db({ title: "DATABASE", label: "value: 120", sub: "reads: 0" }), x: 0, y: 6.8, shadow: true });
  scene.add("requestPacket", { shape: shapes.packet({ text: "GET", icon: "doc" }), x: -4.45, y: 0, o: 0, at: 0.5 });
  scene.add("keyPacket", { shape: shapes.packet({ text: "key", icon: "zap" }), x: 0, y: 0, o: 0, at: 0.5 });
  scene.add("missPacket", { shape: shapes.packet({ text: "miss" }), x: 4.4, y: 0, o: 0, at: 0.5 });
  scene.add("loadPacket", { shape: shapes.packet({ text: "read", icon: "doc" }), x: 0, y: 0, o: 0, at: 0.5 });
  scene.add("burstReadPacket", { shape: shapes.packet({ text: "read ×8", icon: "doc" }), x: 0, y: 0, o: 0, at: 0.5 });
  scene.add("rowPacket", { shape: shapes.packet({ text: "120", icon: "doc" }), x: 0, y: 6.8, o: 0, at: 0.5 });
  scene.add("replyPacket", { shape: shapes.packet({ text: "120", icon: "doc" }), x: 0, y: 0, o: 0, at: 0.5 });
  scene.link("incoming", { from: "client", to: "app", anchor: "center", arrow: true, bend: 0.16 });
  scene.link("deliver", { from: "app", to: "client", anchor: "center", arrow: true, bend: -0.16 });
  scene.link("checkCache", { from: "app", to: "cache", anchor: "center", arrow: true, bend: 0.16 });
  scene.link("cacheMiss", { from: "cache", to: "app", anchor: "center", arrow: true, bend: -0.16 });
  scene.link("dbRead", { from: "app", to: "db", anchor: "center", arrow: true, bend: 0.16 });
  scene.link("dbReturn", { from: "db", to: "app", anchor: "center", arrow: true, bend: -0.16 });
}

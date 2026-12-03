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
  steps: [
    {
      title: { vi: "Quan sát burst khi hết hạn", en: "Observe a burst at expiry" }, kind: "problem",
      body: { vi: "Tám request cùng thấy một key hết hạn. Chúng đến trước khi DB trả lượt đầu.", en: "Eight requests see the same expired key before the first database result arrives." },
      lines: [1], watch: { state: "8 Requests" }, verdict: "run", fit: "all",
      scene: {
        n0: { cls: "is-active" },
        n1: { o: 0.58 },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
      },
    },
    {
      title: { vi: "Mỗi lượt tự đọc DB", en: "Let every request load independently" }, kind: "concept",
      body: { vi: "Nếu từng request tự tải, counter tăng lên 8 dù tất cả đọc cùng dữ liệu.", en: "If each request loads independently, the counter reaches 8 even though they need the same data." },
      lines: [3], watch: { state: "8 DB reads" }, verdict: "run", fit: "all",
      scene: {
        n1: { cls: "is-active" },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Gộp lượt tải cùng key", en: "Coalesce one key's loads" }, kind: "step",
      body: { vi: "Request đầu tạo Promise. Các request sau nhận lại Promise đang chạy.", en: "The first request creates a promise. Following requests reuse that pending promise." },
      lines: [5], watch: { state: "Shared promise" }, verdict: "run", fit: "all",
      scene: {
        n2: { cls: "is-active" },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge02: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Đo số lượt DB", en: "Measure database reads" }, kind: "answer",
      body: { vi: "Chạy burst lần hai. Tám lượt chờ cùng kết quả còn DB được gọi đúng một lần.", en: "Run the second burst. All eight share the result and the database runs once." },
      lines: [8], watch: { state: "1 DB read" }, verdict: "ac", fit: "all",
      scene: {
        n3: { cls: "is-good" },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge02: { p: 1 },
        edge13: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Thêm khóa và lỗi vào thử nghiệm", en: "Test multiple keys and failures" }, kind: "recap",
      body: { vi: "Demo dùng một key. Với nhiều key, lưu Promise theo key và xóa khi hoàn tất hoặc lỗi để lượt sau có thể thử lại.", en: "The demo uses one key. With several keys, store promises by key and remove them after success or failure so a later request can retry." },
      lines: [9], watch: { state: "Per key" }, verdict: "ac", fit: "all",
      scene: {
        n4: { cls: "is-good" },
        edge01: { p: 1 },
        edge02: { p: 1 },
        edge13: { p: 1 },
        edge24: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("n0", { shape: shapes.block({ label: "8 Requests", w: 116, h: 38 }), x: 0, y: 0, shadow: true });
  scene.add("n1", { shape: shapes.block({ label: "8 DB reads", w: 116, h: 38 }), x: -1.58, y: 2.55, shadow: true });
  scene.add("n2", { shape: shapes.block({ label: "Shared promise", w: 156, h: 38 }), x: 1.58, y: 2.55, shadow: true });
  scene.add("n3", { shape: shapes.block({ label: "1 DB read", w: 106, h: 38 }), x: -1.58, y: 5.1, shadow: true });
  scene.add("n4", { shape: shapes.block({ label: "Per key", w: 86, h: 38 }), x: 1.58, y: 5.1, shadow: true });
  scene.link("edge01", { from: "n0", to: "n1", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge02", { from: "n0", to: "n2", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge13", { from: "n1", to: "n3", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge24", { from: "n2", to: "n4", anchor: "center", arrow: true, bend: 0 });
}

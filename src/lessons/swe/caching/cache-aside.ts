import type { Lesson } from "../../../lib/types";

export const lesson: Lesson = {
  track: "swe", topic: "caching", slug: "cache-aside",
  title: { vi: "Cache-aside", en: "Cache-aside" },
  added: "2026-11-29",
  summary: { vi: "Database giữ giá 120 và Cache bắt đầu rỗng.", en: "The database stores 120 and the cache starts empty." },
  level: "medium", minutes: 8, time: "Cache", memory: "Cache Read Path",
  goal: { vi: "Đối chiếu <code>HIT × 2</code>.", en: "Verify <code>HIT × 2</code>." },
  codeLang: "TypeScript",
  code: [
    "const db = new Map([[\"sku42\",120]]);",
    "const cache = new Map&lt;string, number | undefined&gt;();",
    "let reads = 0;",
    "function price(key: string) {",
    "  if (cache.has(key)) return [\"HIT\",cache.get(key)];",
    "  const value = db.get(key);",
    "  reads++;",
    "  cache.set(key,value);",
    "  return [\"MISS\",value];",
    "}",
    "for (let k=0;k&lt;3;k++) console.log(...price(\"sku42\"),reads);",
  ],
  watch: [{ key: "state", label: { vi: "Đang xét", en: "In focus" } }],
  practice: [
    { src: "Azure", name: "Cache-Aside Pattern", lv: "★☆☆", url: "https://learn.microsoft.com/en-us/azure/architecture/patterns/cache-aside" },
  ],
  sceneOptions: { unit: 62 },
  steps: [
    {
      title: { vi: "Đọc giá qua Cache", en: "Read price through the cache" }, kind: "problem",
      body: { vi: "Database giữ giá 120 và Cache bắt đầu rỗng.", en: "The database stores 120 and the cache starts empty." },
      lines: [1], watch: { state: "GET sku42" }, verdict: "run", fit: "all",
      scene: {
        n0: { cls: "is-active" },
        n1: { o: 0.58 },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
      },
    },
    {
      title: { vi: "Tra DB ở lần đầu", en: "Fetch from DB on a miss" }, kind: "concept",
      body: { vi: "App gặp Miss, truy vấn DB một lần rồi lấy 120.", en: "The app misses, reads the database once, and gets 120." },
      lines: [4], watch: { state: "MISS" }, verdict: "run", fit: "all",
      scene: {
        n1: { cls: "is-active" },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Điền Cache sau khi đọc", en: "Populate the cache" }, kind: "step",
      body: { vi: "App ghi giá dưới cùng key sku42 và trả kết quả.", en: "The app stores the value under sku42 and returns it." },
      lines: [7], watch: { state: "Fill 120" }, verdict: "run", fit: "all",
      scene: {
        n2: { cls: "is-active" },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge12: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Đọc hai lượt tiếp", en: "Read the next two requests" }, kind: "answer",
      body: { vi: "Hai request sau Hit. Counter số lượt đọc DB vẫn là 1.", en: "The next two requests hit. The database read counter remains at 1." },
      lines: [9], watch: { state: "HIT × 2" }, verdict: "ac", fit: "all",
      scene: {
        n3: { cls: "is-good" },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge12: { p: 1 },
        edge23: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Thử xóa khóa", en: "Try deleting the key" }, kind: "recap",
      body: { vi: "Xóa sku42 giữa hai request và chạy lại. Lần đọc đầu sau xóa sẽ Miss.", en: "Delete sku42 between reads and rerun. The first read after deletion misses." },
      lines: [11], watch: { state: "DB reads: 1" }, verdict: "ac", fit: "all",
      scene: {
        n4: { cls: "is-good" },
        edge01: { p: 1 },
        edge12: { p: 1 },
        edge23: { p: 1 },
        edge34: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("n0", { shape: shapes.block({ label: "GET sku42", w: 106, h: 38 }), x: -1.58, y: 0, shadow: true });
  scene.add("n1", { shape: shapes.block({ label: "MISS", w: 64, h: 38 }), x: 1.58, y: 0, shadow: true });
  scene.add("n2", { shape: shapes.block({ label: "Fill 120", w: 96, h: 38 }), x: 1.58, y: 2.55, shadow: true });
  scene.add("n3", { shape: shapes.block({ label: "HIT × 2", w: 86, h: 38 }), x: -1.58, y: 2.55, shadow: true });
  scene.add("n4", { shape: shapes.block({ label: "DB reads: 1", w: 126, h: 38 }), x: 0, y: 5.05, shadow: true });
  scene.link("edge01", { from: "n0", to: "n1", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge12", { from: "n1", to: "n2", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge23", { from: "n2", to: "n3", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge34", { from: "n3", to: "n4", anchor: "center", arrow: true, bend: 0 });
}

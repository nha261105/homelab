import type { Lesson } from "../../../lib/types";

export const lesson: Lesson = {
  track: "swe", topic: "caching", slug: "ttl-and-invalidation",
  title: { vi: "TTL và Cache Invalidation khi ghi", en: "TTL and invalidation on writes" },
  added: "2026-11-29",
  summary: { vi: "Cache giữ 100 và hết hạn ở giây 40. Writer commit giá 120 tại giây 0.", en: "Cache holds 100 until second 40. The writer commits price 120 at second 0." },
  level: "medium", minutes: 8, time: "Cache", memory: "Fake Clock",
  goal: { vi: "Đối chiếu <code>At t=40</code>.", en: "Verify <code>At t=40</code>." },
  codeLang: "TypeScript",
  code: [
    "function trial(invalidate: boolean) {",
    "  let db = 100, cached: {value: number; expires: number} | null = {value:100,expires:40};",
    "  function read(t: number) {",
    "    if (!cached || t &gt;= cached.expires) cached={value:db,expires:t+40};",
    "    return cached.value;",
    "  }",
    "  db=120;",
    "  if (invalidate) cached=null;",
    "  console.log(read(1),read(40));",
    "}",
    "trial(false);",
    "trial(true);",
  ],
  watch: [{ key: "state", label: { vi: "Đang xét", en: "In focus" } }],
  practice: [
    { src: "Azure", name: "Cache-Aside Pattern", lv: "★☆☆", url: "https://learn.microsoft.com/en-us/azure/architecture/patterns/cache-aside" },
  ],
  sceneOptions: { unit: 62 },
  steps: [
    {
      title: { vi: "Bắt đầu với TTL còn lại", en: "Start with remaining TTL" }, kind: "problem",
      body: { vi: "Cache giữ 100 và hết hạn ở giây 40. Writer commit giá 120 tại giây 0.", en: "Cache holds 100 until second 40. The writer commits price 120 at second 0." },
      lines: [1], watch: { state: "Price 100" }, verdict: "run", fit: "all",
      scene: {
        n0: { cls: "is-active" },
        n1: { o: 0.58 },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
      },
    },
    {
      title: { vi: "Giữ giá cũ tới expiry", en: "Keep the old value until expiry" }, kind: "concept",
      body: { vi: "Đọc ở giây 1 vẫn thấy 100 nếu chỉ chờ TTL.", en: "Reading at second 1 returns 100 when relying on TTL alone." },
      lines: [4], watch: { state: "Wait TTL" }, verdict: "run", fit: "all",
      scene: {
        n1: { cls: "is-active" },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Xóa khóa sau commit", en: "Invalidate after commit" }, kind: "step",
      body: { vi: "Xóa key sau khi DB commit. Lần đọc giây 1 lấy 120 và điền lại Cache.", en: "Delete the key after DB commit. The read at second 1 fetches 120 and refills the cache." },
      lines: [7], watch: { state: "Invalidate" }, verdict: "run", fit: "all",
      scene: {
        n2: { cls: "is-active" },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge02: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "So khi hết TTL cũ", en: "Compare at the original expiry" }, kind: "answer",
      body: { vi: "Ở giây 40, cả hai cách trả 120. Khác biệt nằm trong cửa sổ dữ liệu cũ sau commit.", en: "At second 40 both paths return 120. The difference is the stale window after commit." },
      lines: [10], watch: { state: "At t=40" }, verdict: "ac", fit: "all",
      scene: {
        n3: { cls: "is-good" },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge02: { p: 1 },
        edge13: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Xem riêng race đọc và ghi", en: "Consider read-write races" }, kind: "recap",
      body: { vi: "Đảo thứ tự xóa và commit trong sơ đồ. Một Reader xen vào có thể điền lại giá cũ, nên thiết kế thật phải xét cả các lượt đọc đồng thời.", en: "Reverse invalidation and commit on the diagram. A read between them can refill stale data, so a live design must account for concurrent reads." },
      lines: [12], watch: { state: "Ordering" }, verdict: "ac", fit: "all",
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
  scene.add("n0", { shape: shapes.block({ label: "Price 100", w: 106, h: 38 }), x: 0, y: 0, shadow: true });
  scene.add("n1", { shape: shapes.block({ label: "Wait TTL", w: 96, h: 38 }), x: -1.58, y: 2.55, shadow: true });
  scene.add("n2", { shape: shapes.block({ label: "Invalidate", w: 116, h: 38 }), x: 1.58, y: 2.55, shadow: true });
  scene.add("n3", { shape: shapes.block({ label: "At t=40", w: 86, h: 38 }), x: -1.58, y: 5.1, shadow: true });
  scene.add("n4", { shape: shapes.block({ label: "Ordering", w: 96, h: 38 }), x: 1.58, y: 5.1, shadow: true });
  scene.link("edge01", { from: "n0", to: "n1", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge02", { from: "n0", to: "n2", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge13", { from: "n1", to: "n3", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge24", { from: "n2", to: "n4", anchor: "center", arrow: true, bend: 0 });
}

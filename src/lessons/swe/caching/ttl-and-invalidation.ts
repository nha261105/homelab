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
  entrance: ["client", "app", "appState", "cache", "db"],
  legend: [
    { cls: "acc", label: { vi: "đang đọc / ghi", en: "read / write" } },
    { cls: "wa", label: { vi: "dữ liệu cũ", en: "stale value" } },
    { cls: "ac", label: { vi: "giá hiện tại", en: "current value" } },
  ],
  steps: [
    {
      title: { vi: "Bắt đầu với TTL còn lại", en: "Start with remaining TTL" }, kind: "problem",
      body: { vi: "Cache giữ 100 và hết hạn ở giây 40. Writer commit giá 120 tại giây 0.", en: "Cache holds 100 until second 40. The writer commits price 120 at second 0." },
      lines: [1], watch: { state: "Price 100" }, verdict: "run", fit: "all",
      scene: {
        client: { cls: "" },
        app: { cls: "is-active" },
        appState: { text: "write price" },
        cache: { text: "price: 100", sub: "expires at t=40", cls: "is-warn" },
        db: { text: "price: 120", sub: "committed t=0", cls: "is-good" },
        appToDb: { p: 1, from: { p: 0 }, dur: 280 },
        dbToApp: { p: 1, from: { p: 0 }, delay: 380, dur: 280 },
        writePacket: { follow: "appToDb", at: 0.95, from: { at: 0.14, o: 1 }, dur: 300, o: 0 },
        commitPacket: { follow: "dbToApp", at: 0.55, from: { at: 0.14, o: 0 }, delay: 380, dur: 300, o: 1, cls: "is-good" },
      },
    },
    {
      title: { vi: "Giữ giá cũ tới expiry", en: "Keep the old value until expiry" }, kind: "concept",
      body: { vi: "Đọc ở giây 1 vẫn thấy 100 nếu chỉ chờ TTL.", en: "Reading at second 1 returns 100 when relying on TTL alone." },
      lines: [4], watch: { state: "Wait TTL" }, verdict: "run", fit: "all",
      scene: {
        client: { cls: "is-active" },
        app: { cls: "is-active" },
        appState: { text: "read cache first" },
        cache: { text: "price: 100", sub: "stale at t=1", cls: "is-bad" },
        db: { text: "price: 120", sub: "not read at t=1", cls: "is-out", o: 0.58 },
        incoming: { p: 1, from: { p: 0 }, dur: 280 },
        appToCache: { p: 1, from: { p: 0 }, dur: 280 },
        cacheToApp: { p: 1, from: { p: 0 }, delay: 380, dur: 280, cls: "v-lt" },
        deliver: { p: 1, from: { p: 0 }, delay: 760, dur: 280 },
        requestPacket: { follow: "incoming", at: 0.95, from: { at: 0.14, o: 1 }, dur: 300, o: 0 },
        keyPacket: { follow: "appToCache", at: 0.95, from: { at: 0.14, o: 1 }, dur: 300, o: 0 },
        stalePacket: { follow: "cacheToApp", at: 0.55, from: { at: 0.14, o: 0 }, delay: 380, dur: 300, o: 1, cls: "is-bad" },
        oldReplyPacket: { follow: "deliver", at: 0.55, from: { at: 0.14, o: 0 }, delay: 760, dur: 300, o: 1, cls: "is-bad" },
      },
    },
    {
      title: { vi: "Xóa khóa sau commit", en: "Invalidate after commit" }, kind: "step",
      body: { vi: "Xóa key sau khi DB commit. Lần đọc giây 1 lấy 120 và điền lại Cache.", en: "Delete the key after DB commit. The read at second 1 fetches 120 and refills the cache." },
      lines: [7], watch: { state: "Invalidate" }, verdict: "run", fit: "all",
      scene: {
        client: { cls: "is-active" },
        app: { cls: "is-active" },
        appState: { text: "miss → DB → fill" },
        cache: { text: "price: 120", sub: "refilled after DEL", cls: "is-good" },
        db: { text: "price: 120", sub: "committed t=0", cls: "is-good" },
        incoming: { p: 1, from: { p: 0 }, dur: 280 },
        appToCache: { p: 1, from: { p: 0 }, dur: 280 },
        appToDb: { p: 1, from: { p: 0 }, dur: 280 },
        dbToApp: { p: 1, from: { p: 0 }, delay: 380, dur: 280 },
        deliver: { p: 1, from: { p: 0 }, delay: 760, dur: 280 },
        requestPacket: { follow: "incoming", at: 0.95, from: { at: 0.14, o: 1 }, dur: 240, o: 0 },
        deletePacket: { follow: "appToCache", at: 0.95, from: { at: 0.14, o: 1 }, dur: 240, o: 0 },
        readPacket: { follow: "appToDb", at: 0.95, from: { at: 0.14, o: 1 }, dur: 240, o: 0 },
        newValuePacket: { follow: "dbToApp", at: 0.55, from: { at: 0.14, o: 0 }, delay: 380, dur: 240, o: 1, cls: "is-good" },
        fillPacket: { follow: "appToCache", at: 0.55, from: { at: 0.14, o: 0 }, delay: 760, dur: 240, o: 1, cls: "is-good" },
        newReplyPacket: { follow: "deliver", at: 0.55, from: { at: 0.14, o: 0 }, delay: 760, dur: 240, o: 1, cls: "is-good" },
      },
    },
    {
      title: { vi: "So khi hết TTL cũ", en: "Compare at the original expiry" }, kind: "answer",
      body: { vi: "Ở giây 40, cả hai cách trả 120. Khác biệt nằm trong cửa sổ dữ liệu cũ sau commit.", en: "At second 40 both paths return 120. The difference is the stale window after commit." },
      lines: [10], watch: { state: "At t=40" }, verdict: "ac", fit: "all",
      scene: {
        client: { cls: "is-good" },
        app: { cls: "is-good" },
        appState: { text: "TTL / DEL → 120" },
        cache: { text: "price: 120", sub: "fresh at t=40", cls: "is-good" },
        db: { text: "price: 120", sub: "current value", cls: "is-good" },
        incoming: { p: 1, from: { p: 0 }, dur: 280 },
        appToCache: { p: 1, from: { p: 0 }, dur: 280 },
        cacheToApp: { p: 1, from: { p: 0 }, delay: 380, dur: 280, cls: "v-eq" },
        appToDb: { p: 1, from: { p: 0 }, dur: 280 },
        dbToApp: { p: 1, from: { p: 0 }, delay: 380, dur: 280 },
        deliver: { p: 1, from: { p: 0 }, delay: 760, dur: 280 },
        requestPacket: { follow: "incoming", at: 0.95, from: { at: 0.14, o: 1 }, dur: 240, o: 0 },
        keyPacket: { follow: "appToCache", at: 0.95, from: { at: 0.14, o: 1 }, dur: 240, o: 0 },
        currentPacket: { follow: "cacheToApp", at: 0.55, from: { at: 0.14, o: 0 }, delay: 380, dur: 240, o: 1, cls: "is-good" },
        readPacket: { follow: "appToDb", at: 0.95, from: { at: 0.14, o: 1 }, dur: 240, o: 0 },
        newValuePacket: { follow: "dbToApp", at: 0.55, from: { at: 0.14, o: 0 }, delay: 380, dur: 240, o: 1, cls: "is-good" },
        newReplyPacket: { follow: "deliver", at: 0.55, from: { at: 0.14, o: 0 }, delay: 760, dur: 240, o: 1, cls: "is-good" },
      },
    },
    {
      title: { vi: "Xem riêng race đọc và ghi", en: "Consider read-write races" }, kind: "recap",
      body: { vi: "Đảo thứ tự xóa và commit trong sơ đồ. Một Reader xen vào có thể điền lại giá cũ, nên thiết kế thật phải xét cả các lượt đọc đồng thời.", en: "Reverse invalidation and commit on the diagram. A read between them can refill stale data, so a live design must account for concurrent reads." },
      lines: [12], watch: { state: "Ordering" }, verdict: "ac", fit: "all",
      scene: {
        client: { cls: "is-active" },
        app: { cls: "is-active" },
        appState: { text: "read / write race" },
        cache: { text: "price: 100", sub: "refilled before commit", cls: "is-bad" },
        db: { text: "price: 120", sub: "commit after DEL", cls: "is-good" },
        incoming: { p: 1, from: { p: 0 }, delay: 240, dur: 280 },
        appToCache: { p: 1, from: { p: 0 }, dur: 280 },
        appToDb: { p: 1, from: { p: 0 }, delay: 240, dur: 280 },
        dbToApp: { p: 1, from: { p: 0 }, delay: 620, dur: 280 },
        deliver: { p: 1, from: { p: 0 }, delay: 920, dur: 280 },
        requestPacket: { follow: "incoming", at: 0.95, from: { at: 0.14, o: 1 }, delay: 240, dur: 210, o: 0 },
        deletePacket: { follow: "appToCache", at: 0.95, from: { at: 0.14, o: 1 }, dur: 210, o: 0 },
        readPacket: { follow: "appToDb", at: 0.95, from: { at: 0.14, o: 1 }, delay: 240, dur: 210, o: 0 },
        staleReadPacket: { follow: "dbToApp", at: 0.55, from: { at: 0.14, o: 0 }, delay: 620, dur: 210, o: 1, cls: "is-bad" },
        fillPacket: { follow: "appToCache", at: 0.55, from: { at: 0.14, o: 0 }, delay: 920, dur: 210, o: 1, cls: "is-bad" },
        oldReplyPacket: { follow: "deliver", at: 0.55, from: { at: 0.14, o: 0 }, delay: 920, dur: 210, o: 1, cls: "is-bad" },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("client", { shape: shapes.browser({ w: 120, label: "GET price", sub: "reader" }), x: -4.45, y: 0, shadow: true });
  scene.add("app", { shape: shapes.server({ w: 152, label: "price(key)" }), x: 0, y: 0, shadow: true });
  scene.add("appState", { shape: shapes.pill({ text: "read / write", h: 20 }), x: 0, y: -3.2 });
  scene.add("cache", { shape: shapes.cache({ w: 152, label: "price: 100", sub: "expires at t=40" }), x: 4.6, y: 0, shadow: true });
  scene.add("db", { shape: shapes.db({ title: "DATABASE", label: "price: 100", sub: "t=0" }), x: 0, y: 6.8, shadow: true });
  scene.add("requestPacket", { shape: shapes.packet({ text: "GET", icon: "doc" }), x: -4.45, y: 0, o: 0, at: 0.5 });
  scene.add("oldReplyPacket", { shape: shapes.packet({ text: "100", icon: "doc" }), x: 0, y: 0, o: 0, at: 0.5 });
  scene.add("newReplyPacket", { shape: shapes.packet({ text: "120", icon: "doc" }), x: 0, y: 0, o: 0, at: 0.5 });
  scene.add("keyPacket", { shape: shapes.packet({ text: "key", icon: "zap" }), x: 0, y: 0, o: 0, at: 0.5 });
  scene.add("deletePacket", { shape: shapes.packet({ text: "DEL", icon: "zap" }), x: 0, y: 0, o: 0, at: 0.5 });
  scene.add("fillPacket", { shape: shapes.packet({ text: "SET", icon: "zap" }), x: 0, y: 0, o: 0, at: 0.5 });
  scene.add("stalePacket", { shape: shapes.packet({ text: "100", icon: "doc" }), x: 4.6, y: 0, o: 0, at: 0.5 });
  scene.add("currentPacket", { shape: shapes.packet({ text: "120", icon: "doc" }), x: 4.6, y: 0, o: 0, at: 0.5 });
  scene.add("missPacket", { shape: shapes.packet({ text: "miss" }), x: 4.6, y: 0, o: 0, at: 0.5 });
  scene.add("writePacket", { shape: shapes.packet({ text: "write", icon: "doc" }), x: 0, y: 0, o: 0, at: 0.5 });
  scene.add("readPacket", { shape: shapes.packet({ text: "read", icon: "doc" }), x: 0, y: 0, o: 0, at: 0.5 });
  scene.add("commitPacket", { shape: shapes.packet({ text: "ok", icon: "check" }), x: 0, y: 6.8, o: 0, at: 0.5 });
  scene.add("staleReadPacket", { shape: shapes.packet({ text: "100", icon: "doc" }), x: 0, y: 6.8, o: 0, at: 0.5 });
  scene.add("newValuePacket", { shape: shapes.packet({ text: "120", icon: "doc" }), x: 0, y: 6.8, o: 0, at: 0.5 });
  scene.link("incoming", { from: "client", to: "app", anchor: "center", arrow: true, bend: 0.16 });
  scene.link("deliver", { from: "app", to: "client", anchor: "center", arrow: true, bend: -0.16 });
  scene.link("appToCache", { from: "app", to: "cache", anchor: "center", arrow: true, bend: 0.16 });
  scene.link("cacheToApp", { from: "cache", to: "app", anchor: "center", arrow: true, bend: -0.16 });
  scene.link("appToDb", { from: "app", to: "db", anchor: "center", arrow: true, bend: 0.16 });
  scene.link("dbToApp", { from: "db", to: "app", anchor: "center", arrow: true, bend: -0.16 });
}

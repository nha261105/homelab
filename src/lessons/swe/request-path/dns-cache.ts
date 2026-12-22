import type { Lesson } from "../../../lib/types";

export const lesson: Lesson = {
  track: "swe",
  topic: "request-path",
  slug: "dns-cache",
  title: { vi: "DNS Cache và TTL", en: "DNS caching and TTL" },
  added: "2026-11-28",
  summary: {
    vi: "Theo cùng bản ghi DNS qua lượt tra đầu tiên, lượt dùng Cache và lượt tra lại khi hết TTL.",
    en: "Follow one DNS record through its first lookup, a cache hit, and a fresh lookup after expiry.",
  },
  level: "basic", minutes: 7, time: "DNS", memory: "dig",
  goal: { vi: "Theo dõi một bản ghi có TTL <b>60 giây</b>.", en: "Track a record with a <b>60-second</b> TTL." },
  codeLang: "Shell",
  code: [
    "dig example.org A +noall +answer +stats",
    "sleep 2",
    "dig example.org A +noall +answer +stats",
  ],
  watch: [
    { key: "now", label: { vi: "Đồng hồ (s)", en: "Clock (s)" } },
    { key: "cache", label: { vi: "Kết quả Cache", en: "Cache result" } },
    { key: "ttl", label: { vi: "TTL trả về (s)", en: "Returned TTL (s)" } },
  ],
  practice: [
    { src: "Cloudflare", name: "What is DNS?", lv: "★☆☆", url: "https://www.cloudflare.com/learning/dns/what-is-dns/" },
    { src: "ISC", name: "BIND 9 Manual Pages", lv: "★★☆", url: "https://bind9.readthedocs.io/en/latest/manpages.html" },
  ],
  sceneOptions: { unit: 62 },
  legend: [
    { cls: "acc", label: { vi: "đang tra", en: "querying" } },
    { cls: "tle", label: { vi: "Cache Miss", en: "cache miss" } },
    { cls: "ac", label: { vi: "Cache Hit", en: "cache hit" } },
  ],
  entrance: ["client", "resolver", "authority", "ttl"],
  steps: [
    {
      title: { vi: "Client cần một IP", en: "The client needs an IP" }, kind: "problem",
      body: {
        vi: "Client hỏi Recursive Resolver về bản ghi A của một hostname. Scene dùng bản ghi mẫu có TTL 60 giây. Trong Terminal, dùng <code>dig</code> để xem câu trả lời và trường <code>SERVER</code>.",
        en: "A client asks a recursive resolver for a hostname's A record. The scene uses a sample record with a 60-second TTL. In the terminal, use <code>dig</code> to inspect the answer and the <code>SERVER</code> field.",
      },
      lines: [1], watch: { now: 0 }, verdict: "run", fit: "all",
      scene: {
        client: { cls: "is-active" },
        query: { p: 1, from: { p: 0 }, dur: 520, cls: "" },
        queryPacket: { follow: "query", at: 0.55, from: { at: 0.14, o: 0 }, dur: 420, o: 1, cls: "is-active" },
        ttl: { w: 180, sub: "60 s", cls: "is-active" },
      },
    },
    {
      title: { vi: "Lần đầu Cache Miss", en: "The first lookup misses" }, kind: "step",
      body: {
        vi: "Ở giây 0 của timeline, Resolver chưa có bản ghi nên tra nguồn có thẩm quyền. Resolver lưu kết quả đến giây 60. TTL ở lần chạy <code>dig</code> đầu có thể đã giảm vì Resolver từng trả lời truy vấn đó.",
        en: "At second 0 on the timeline, the resolver has no cached record and queries the authoritative source. It caches that result until second 60. The TTL in your first <code>dig</code> response may already have counted down if the resolver answered that query before.",
      },
      lines: [1], watch: { now: 0, cache: "MISS", ttl: 60 }, verdict: "run", fit: "all",
      scene: {
        resolver: { cls: "is-warn" },
        authority: { cls: "is-active" },
        miss: { p: 1, from: { p: 0 }, dur: 520, cls: "" },
        returnRecord: { p: 1, from: { p: 0 }, delay: 260, dur: 420, cls: "v-eq" },
        queryPacket: { follow: "miss", at: 0.95, from: { at: 0.14, o: 1 }, dur: 420, o: 0, cls: "is-warn" },
        recordPacket: { follow: "returnRecord", at: 0.55, from: { at: 0.14, o: 0 }, delay: 260, dur: 420, o: 1, cls: "is-good" },
        ttl: { w: 180, sub: "60 s", cls: "is-good" },
      },
    },
    {
      title: { vi: "TTL còn 35 giây", en: "The TTL has 35 seconds left" }, kind: "step",
      body: {
        vi: "Trong scene, truy vấn ở giây 25 dùng Cache và TTL còn <code>60 − 25 = 35</code> giây. Với bài tập, hỏi cùng Resolver hai lần và so số ở cột thứ hai của cùng bản ghi A.",
        en: "In the scene, a query at second 25 hits the cache with <code>60 − 25 = 35</code> seconds left. In the lab, query the same resolver twice and compare the second column for the same A record.",
      },
      lines: [1, 2, 3], watch: { now: 25, cache: "HIT", ttl: 35 }, verdict: "run", fit: "all",
      scene: {
        resolver: { cls: "is-good" },
        answer: { p: 1, from: { p: 0 }, dur: 520, cls: "v-eq" },
        recordPacket: { follow: "answer", at: 0.55, from: { at: 0.14, o: 0 }, dur: 420, o: 1, cls: "is-good" },
        ttl: { w: 105, sub: "35 s", cls: "is-active" },
      },
    },
    {
      title: { vi: "Hết TTL, tra lại", en: "Look it up after expiry" }, kind: "answer",
      body: {
        vi: "Ở giây 60, TTL cũ hết. Truy vấn tiếp theo lấy bản ghi mới trong timeline giả định. TTL có thể tăng trở lại khi Resolver làm mới kết quả.",
        en: "At second 60 the original TTL expires. The next lookup gets a fresh record in this timeline. You may see the TTL increase when the resolver refreshes an answer.",
      },
      lines: [3], watch: { now: 60, cache: "MISS", ttl: 60 }, verdict: "ac", fit: "all",
      scene: {
        resolver: { cls: "is-warn" },
        authority: { cls: "is-active" },
        miss: { p: 1, from: { p: 0 }, dur: 520, cls: "" },
        returnRecord: { p: 1, from: { p: 0 }, delay: 260, dur: 420, cls: "v-eq" },
        queryPacket: { follow: "miss", at: 0.95, from: { at: 0.14, o: 1 }, dur: 420, o: 0, cls: "is-warn" },
        recordPacket: { follow: "returnRecord", at: 0.55, from: { at: 0.14, o: 0 }, delay: 260, dur: 420, o: 1, cls: "is-good" },
        ttl: { w: 180, sub: "60 s", cls: "is-active" },
      },
    },
    {
      title: { vi: "TTL giảm theo thời gian", en: "The TTL counts down" }, kind: "recap",
      body: {
        vi: "Ở giây 61, TTL mới còn 59 giây trong scene. Khi kiểm tra thực tế, TTL là dấu hiệu để đối chiếu. Muốn xác định Cache Hit hoặc Miss chắc chắn, cần log hoặc Metrics của Resolver.",
        en: "At second 61 the new TTL has 59 seconds left in the scene. In practice the TTL is a clue. To determine a cache hit or miss conclusively, consult resolver logs or metrics.",
      },
      lines: [1, 3], watch: { now: 61, cache: "HIT", ttl: 59 }, verdict: "ac", fit: "all",
      scene: {
        resolver: { cls: "is-good" },
        answer: { p: 1, from: { p: 0 }, dur: 520, cls: "v-eq" },
        recordPacket: { follow: "answer", at: 0.55, from: { at: 0.14, o: 0 }, dur: 420, o: 1, cls: "is-good" },
        ttl: { w: 177, sub: "59 s", cls: "is-good" },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("client", { shape: shapes.browser({ label: "example.org", sub: "A lookup" }), x: -5, y: 0.6, shadow: true });
  scene.add("resolver", { shape: shapes.entity({ icon: "dns", title: "RESOLVER", label: "recursive", sub: "DNS cache" }), x: 0, y: 0.6, shadow: true });
  scene.add("authority", { shape: shapes.entity({ icon: "dns", title: "AUTHORITY", label: "example.org", sub: "A record" }), x: 5, y: 0.6, shadow: true });
  scene.add("ttl", { shape: shapes.bar({ maxW: 180, label: "TTL", sub: "60 s" }), x: 0, y: 5.8, w: 180, shadow: true });
  scene.add("queryPacket", { shape: shapes.packet({ text: "A?", icon: "dns" }), x: -5, y: 0.6, o: 0, at: 0.5 });
  scene.add("recordPacket", { shape: shapes.packet({ text: "IP", icon: "doc" }), x: 5, y: 0.6, o: 0, at: 0.5 });
  scene.link("query", { from: "client", to: "resolver", anchor: "center", arrow: true, bend: 0.16 });
  scene.link("miss", { from: "resolver", to: "authority", anchor: "center", arrow: true, bend: 0.16 });
  scene.link("returnRecord", { from: "authority", to: "resolver", anchor: "center", arrow: true, bend: -0.16 });
  scene.link("answer", { from: "resolver", to: "client", anchor: "center", arrow: true, bend: -0.16 });
}

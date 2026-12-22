import type { Lesson } from "../../../lib/types";

export const lesson: Lesson = {
  track: "swe", topic: "rate-limit", slug: "limit-identity",
  title: { vi: "Chọn Rate Limit Key", en: "Choosing a rate-limit key" },
  added: "2026-11-29",
  summary: { vi: "Alice và Bob đi qua cùng IP. Mỗi người gửi hai request khi giới hạn là 2 mỗi key.", en: "Alice and Bob share an IP and each send two requests under a limit of two per key." },
  level: "medium", minutes: 8, time: "Rate Limiting", memory: "Limiter Keys",
  goal: { vi: "Đối chiếu <code>2 vs 0 errors</code>.", en: "Verify <code>2 vs 0 errors</code>." },
  codeLang: "TypeScript",
  code: [
    "const users=[\"alice\",\"alice\",\"bob\",\"bob\"];",
    "function run(key: (user: string) =&gt; string) {",
    "  const seen=new Map&lt;string, number&gt;();",
    "  return users.map(user=&gt;{",
    "    const id=key(user), n=seen.get(id)??0;",
    "    if(n===2) return 429;",
    "    seen.set(id,n+1); return 200;",
    "  });",
    "}",
    "console.log(...run(()=&gt;\"shared-ip\"));",
    "console.log(...run(user=&gt;user));",
  ],
  watch: [{ key: "state", label: { vi: "Đang xét", en: "In focus" } }],
  practice: [
    { src: "Redis", name: "Build 5 Rate Limiters with Redis", lv: "★☆☆", url: "https://redis.io/tutorials/howtos/ratelimiting/" },
  ],
  sceneOptions: { unit: 62 },
  entrance: ["n0", "n1", "n2", "n3", "n4"],
  legend: [
    { cls: "acc", label: { vi: "đang xét", en: "in focus" } },
    { cls: "ac", label: { vi: "được chấp nhận", en: "accepted" } },
  ],
  steps: [
    {
      title: { vi: "Hai user chung địa chỉ", en: "Two users share an address" }, kind: "problem",
      body: { vi: "Alice và Bob đi qua cùng IP. Mỗi người gửi hai request khi giới hạn là 2 mỗi key.", en: "Alice and Bob share an IP and each send two requests under a limit of two per key." },
      lines: [1], watch: { state: "Shared IP" }, verdict: "run", fit: "all",
      scene: {
        n0: { cls: "is-active" },
        n1: { o: 0.58 },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
      },
    },
    {
      title: { vi: "Hai user dùng chung bucket", en: "Share one IP bucket" }, kind: "concept",
      body: { vi: "Hai request Alice dùng hết quota IP. Cả hai request Bob nhận 429.", en: "Alice's two requests consume the IP quota. Bob receives two 429s." },
      lines: [4], watch: { state: "IP bucket" }, verdict: "run", fit: "all",
      scene: {
        n1: { cls: "is-active" },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Đổi sang key theo tài khoản", en: "Key by account instead" }, kind: "step",
      body: { vi: "Dùng ID đã xác thực. Mỗi người có bucket riêng và cả bốn lượt nhận 200.", en: "Use the authenticated ID. Each account gets a bucket and all four requests return 200." },
      lines: [7], watch: { state: "Account key" }, verdict: "run", fit: "all",
      scene: {
        n2: { cls: "is-active" },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge02: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Đo ảnh hưởng lên người dùng", en: "Measure per-user impact" }, kind: "answer",
      body: { vi: "Đếm số 429 của Bob trước và sau. Policy phù hợp phụ thuộc mục đích giới hạn.", en: "Count Bob's 429s before and after. The suitable policy depends on what the limit protects." },
      lines: [9], watch: { state: "2 vs 0 errors" }, verdict: "ac", fit: "all",
      scene: {
        n3: { cls: "is-good" },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge02: { p: 1 },
        edge13: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Xét request chưa xác thực", en: "Consider unauthenticated traffic" }, kind: "recap",
      body: { vi: "Chạy demo rồi thêm ngưỡng toàn dịch vụ. Key người dùng cần lấy từ identity đáng tin.", en: "Run the demo and add an overall service limit. User keys should come from trusted identity." },
      lines: [11], watch: { state: "Layered limits" }, verdict: "ac", fit: "all",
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
  scene.add("n0", { shape: shapes.browser({ title: "CLIENTS", label: "Alice + Bob", sub: "same IP" }), x: -3.6, y: 0, shadow: true });
  scene.add("n1", { shape: shapes.entity({ icon: "shield", title: "LIMITER", label: "Shared IP", sub: "2 per key" }), x: 0, y: 0, shadow: true });
  scene.add("n2", { shape: shapes.entity({ icon: "key", title: "LIMITER", label: "Account ID", sub: "2 per user" }), x: 0, y: 5.5, shadow: true });
  scene.add("n3", { shape: shapes.doc({ title: "OUTCOME", label: "2 vs 0 errors", sub: "Bob's 429s" }), x: 3.6, y: 0, shadow: true });
  scene.add("n4", { shape: shapes.entity({ icon: "gateway", title: "GATEWAY", label: "global + user", sub: "layered limits" }), x: 3.6, y: 5.5, shadow: true });
  scene.link("edge01", { from: "n0", to: "n1", anchor: "center", arrow: true, bend: 0.12 });
  scene.link("edge02", { from: "n0", to: "n2", anchor: "center", arrow: true, bend: -0.12 });
  scene.link("edge13", { from: "n1", to: "n3", anchor: "center", arrow: true, bend: 0.08 });
  scene.link("edge24", { from: "n2", to: "n4", anchor: "center", arrow: true, bend: -0.08 });
}

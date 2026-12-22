import type { Lesson } from "../../../lib/types";

export const lesson: Lesson = {
  track: "swe", topic: "rate-limit", slug: "sliding-window-limit",
  title: { vi: "Rate Limiting bằng Sliding Window", en: "Sliding window rate limits" },
  added: "2026-11-29",
  summary: { vi: "Hai limiter đều cho tối đa 3 lượt trong cửa sổ của chúng. Khác biệt là cách chọn ranh giới.", en: "Both limiters allow three requests per window. They differ in how the boundary is chosen." },
  level: "medium", minutes: 8, time: "Rate Limiting", memory: "Request Timeline",
  goal: { vi: "Đối chiếu <code>200 / 429</code>.", en: "Verify <code>200 / 429</code>." },
  codeLang: "TypeScript",
  code: [
    "const fixed = new Map&lt;number, number&gt;(), recent: number[] = [];",
    "function status(t: number) {",
    "  const bin=Math.floor(t/10);",
    "  const n=fixed.get(bin)??0;",
    "  if (n&lt;3) fixed.set(bin,n+1);",
    "  while (recent.length &amp;&amp; recent[0]&lt;=t-10) recent.shift();",
    "  const ok=recent.length&lt;3;",
    "  if(ok) recent.push(t);",
    "  return [n&lt;3?200:429,ok?200:429].join(\"/\");",
    "}",
    "console.log([9,9,9,10,10,10,19].map(status).join(\" \"));",
  ],
  watch: [{ key: "state", label: { vi: "Đang xét", en: "In focus" } }],
  practice: [
    { src: "Redis", name: "Build 5 Rate Limiters with Redis", lv: "★☆☆", url: "https://redis.io/tutorials/howtos/ratelimiting/" },
  ],
  sceneOptions: { unit: 62 },
  entrance: ["n0", "n1", "n2", "n3", "n4"],
  legend: [
    { cls: "acc", label: { vi: "đang xét", en: "in focus" } },
    { cls: "ac", label: { vi: "kết quả đúng", en: "correct result" } },
  ],
  steps: [
    {
      title: { vi: "Cùng một ngưỡng", en: "Use the same threshold" }, kind: "problem",
      body: { vi: "Hai limiter đều cho tối đa 3 lượt trong cửa sổ của chúng. Khác biệt là cách chọn ranh giới.", en: "Both limiters allow three requests per window. They differ in how the boundary is chosen." },
      lines: [1], watch: { state: "3 / 10 s" }, verdict: "run", fit: "all",
      scene: {
        n0: { cls: "is-active" },
        n1: { o: 0.58 },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
      },
    },
    {
      title: { vi: "Lấp đầy cửa sổ đầu", en: "Fill the first window" }, kind: "concept",
      body: { vi: "Ba lượt ở giây 9 được cả hai cách chấp nhận.", en: "Three requests at second 9 pass both implementations." },
      lines: [4], watch: { state: "t=9 × 3" }, verdict: "run", fit: "all",
      scene: {
        n1: { cls: "is-active" },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Vượt qua ranh giới cố định", en: "Cross the fixed boundary" }, kind: "step",
      body: { vi: "Fixed Window bắt đầu bucket mới ở giây 10 nên cho thêm ba lượt. Sliding Window vẫn giữ ba lượt giây 9.", en: "The fixed window resets at second 10 and accepts three more. The sliding window still includes the three at second 9." },
      lines: [7], watch: { state: "t=10" }, verdict: "run", fit: "all",
      scene: {
        n2: { cls: "is-active" },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge02: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "So hai phản hồi", en: "Compare the two results" }, kind: "answer",
      body: { vi: "Ở giây 10, kết quả mỗi lượt là 200 ở Fixed và 429 ở Sliding. Ở giây 19, lượt giây 9 rời khoảng.", en: "At second 10, each request gets 200 from fixed and 429 from sliding. At second 19, requests at 9 leave the interval." },
      lines: [9], watch: { state: "200 / 429" }, verdict: "ac", fit: "all",
      scene: {
        n3: { cls: "is-good" },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge02: { p: 1 },
        edge13: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Ghi rõ biên cửa sổ", en: "Specify interval boundaries" }, kind: "recap",
      body: { vi: "Đổi một timestamp sát biên và kiểm tra. Demo chỉ đếm các lượt được phép.", en: "Move one timestamp near the boundary and check it. This example counts accepted requests only." },
      lines: [11], watch: { state: "(t−10, t]" }, verdict: "ac", fit: "all",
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
  scene.add("n0", { shape: shapes.shield({ title: "LIMITER", label: "3 / 10 s", sub: "fixed vs sliding" }), x: -3.6, y: 0, shadow: true });
  scene.add("n1", { shape: shapes.lane({ title: "START", label: "t=9 × 3", w: 160 }), x: 0, y: 0, shadow: true });
  scene.add("n2", { shape: shapes.lane({ title: "FIXED", label: "t=10 × 3", w: 160 }), x: 0, y: 5.5, shadow: true });
  scene.add("n3", { shape: shapes.doc({ title: "RESPONSES", label: "200 / 429", sub: "fixed / sliding" }), x: 3.6, y: 0, shadow: true });
  scene.add("n4", { shape: shapes.lane({ title: "SLIDING", label: "(t−10, t]", w: 160 }), x: 3.6, y: 5.5, shadow: true });
  scene.link("edge01", { from: "n0", to: "n1", anchor: "center", arrow: true, bend: 0.12 });
  scene.link("edge02", { from: "n0", to: "n2", anchor: "center", arrow: true, bend: -0.12 });
  scene.link("edge13", { from: "n1", to: "n3", anchor: "center", arrow: true, bend: 0.08 });
  scene.link("edge24", { from: "n2", to: "n4", anchor: "center", arrow: true, bend: -0.08 });
}

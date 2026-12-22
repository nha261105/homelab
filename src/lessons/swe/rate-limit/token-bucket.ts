import type { Lesson } from "../../../lib/types";

export const lesson: Lesson = {
  track: "swe", topic: "rate-limit", slug: "token-bucket",
  title: { vi: "Token bucket", en: "Token bucket" },
  added: "2026-11-29",
  summary: { vi: "Ban đầu có 3 token, sức chứa tối đa 3, nạp 1 token mỗi giây.", en: "Start with 3 tokens, cap the bucket at 3, and add 1 token per second." },
  level: "medium", minutes: 8, time: "Rate Limiting", memory: "Fake Clock",
  goal: { vi: "Đối chiếu <code>t=1 → 200</code>.", en: "Verify <code>t=1 → 200</code>." },
  codeLang: "TypeScript",
  code: [
    "let left=3,last=0;",
    "function allow(t: number) {",
    "  left=Math.min(3,left+t-last);",
    "  last=t;",
    "  if (left&lt;1) return 429;",
    "  left--;",
    "  return 200;",
    "}",
    "console.log([0,0,0,0,1].map(allow).join(\" \"));",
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
    { cls: "wa", label: { vi: "bị từ chối", en: "rejected" } },
  ],
  steps: [
    {
      title: { vi: "Chọn sức chứa và refill", en: "Set capacity and refill" }, kind: "problem",
      body: { vi: "Ban đầu có 3 token, sức chứa tối đa 3, nạp 1 token mỗi giây.", en: "Start with 3 tokens, cap the bucket at 3, and add 1 token per second." },
      lines: [1], watch: { state: "Bucket 3" }, verdict: "run", fit: "all",
      scene: {
        n0: { cls: "is-active" },
        n1: { o: 0.58 },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
      },
    },
    {
      title: { vi: "Cho phép burst nhỏ", en: "Allow a small burst" }, kind: "concept",
      body: { vi: "Ba lượt ở giây 0 mỗi lượt dùng 1 token, nên cả ba nhận 200.", en: "Three requests at second 0 consume one token each and all return 200." },
      lines: [3], watch: { state: "3 allowed" }, verdict: "run", fit: "all",
      scene: {
        n1: { cls: "is-active" },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Chặn lượt vượt khả năng", en: "Reject the extra request" }, kind: "step",
      body: { vi: "Lượt thứ tư ở cùng thời điểm thấy 0 token và nhận 429.", en: "The fourth request at the same instant sees zero tokens and receives 429." },
      lines: [5], watch: { state: "429" }, verdict: "run", fit: "all",
      scene: {
        n2: { cls: "is-bad" },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge12: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Dùng token vừa nạp", en: "Spend the refilled token" }, kind: "answer",
      body: { vi: "Đến giây 1, một token mới cho phép lượt thứ năm.", en: "At second 1, one new token lets the fifth request through." },
      lines: [8], watch: { state: "t=1 → 200" }, verdict: "ac", fit: "all",
      scene: {
        n3: { cls: "is-good" },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge12: { p: 1 },
        edge23: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Giữ phép cập nhật nguyên tử", en: "Keep the update atomic" }, kind: "recap",
      body: { vi: "Chạy demo rồi thêm request ở giây 1. Khi nhiều instance chia bucket, refill và consume cần cập nhật nguyên tử.", en: "Run the demo and add another request at second 1. With multiple instances sharing a bucket, refill and consume must be atomic." },
      lines: [9], watch: { state: "Atomic update" }, verdict: "ac", fit: "all",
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
  scene.add("n0", { shape: shapes.entity({ icon: "token", title: "LIMITER", label: "3 / 3", sub: "+1 token / s" }), x: -3.6, y: 0, shadow: true });
  scene.add("n1", { shape: shapes.tile({ icon: "check", label: "3 × 200", sub: "t=0" }), x: 0, y: 0, shadow: true });
  scene.add("n2", { shape: shapes.pill({ text: "429" }), x: 3.6, y: 0, shadow: true });
  scene.add("n3", { shape: shapes.doc({ title: "RESPONSE", label: "t=1 → 200", sub: "after refill" }), x: 0, y: 5.5, shadow: true });
  scene.add("n4", { shape: shapes.db({ title: "REDIS", label: "bucket", sub: "atomic update" }), x: 3.6, y: 5.5, shadow: true });
  scene.link("edge01", { from: "n0", to: "n1", anchor: "center", arrow: true, bend: 0.14 });
  scene.link("edge12", { from: "n1", to: "n2", anchor: "center", arrow: true, bend: 0.08 });
  scene.link("edge23", { from: "n2", to: "n3", anchor: "center", arrow: true, bend: -0.12 });
  scene.link("edge34", { from: "n3", to: "n4", anchor: "center", arrow: true, bend: -0.08 });
}

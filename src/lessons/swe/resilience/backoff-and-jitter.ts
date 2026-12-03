import type { Lesson } from "../../../lib/types";

export const lesson: Lesson = {
  track: "swe", topic: "resilience", slug: "backoff-and-jitter",
  title: { vi: "Retry, Backoff và Jitter", en: "Retries, backoff, and jitter" },
  added: "2026-11-29",
  summary: { vi: "Năm Client nhận lỗi tạm thời cùng lúc. Mỗi Client định retry một lần.", en: "Five clients receive a transient error at the same time. Each plans one retry." },
  level: "hard", minutes: 8, time: "Reliability", memory: "Seeded Retry Model",
  goal: { vi: "Đối chiếu <code>Peak bucket</code>.", en: "Verify <code>Peak bucket</code>." },
  codeLang: "TypeScript",
  code: [
    "let seed=7;",
    "function draw(){",
    "  seed=(seed*48271)%2147483647;",
    "  return seed/2147483647;",
    "}",
    "const samples=Array.from({length:5},()=&gt;Math.floor(draw()*100));",
    "const buckets=new Map&lt;number, number&gt;();",
    "for(const t of samples) buckets.set(Math.floor(t/20),(buckets.get(Math.floor(t/20))??0)+1);",
    "console.log(\"fixed largest bucket\",5);",
    "console.log(\"jitter largest bucket\",Math.max(...buckets.values()));",
  ],
  watch: [{ key: "state", label: { vi: "Đang xét", en: "In focus" } }],
  practice: [
    { src: "AWS", name: "Timeouts, retries, and backoff with jitter", lv: "★☆☆", url: "https://builder.aws.com/content/3EumjoZascWd1oZiEgL8ORlv3qE/timeouts-retries-and-backoff-with-jitter" },
  ],
  sceneOptions: { unit: 62 },
  steps: [
    {
      title: { vi: "Cùng lỗi tại một thời điểm", en: "Start from a shared failure" }, kind: "problem",
      body: { vi: "Năm Client nhận lỗi tạm thời cùng lúc. Mỗi Client định retry một lần.", en: "Five clients receive a transient error at the same time. Each plans one retry." },
      lines: [1], watch: { state: "5 clients" }, verdict: "run", fit: "all",
      scene: {
        n0: { cls: "is-active" },
        n1: { o: 0.58 },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
      },
    },
    {
      title: { vi: "Quan sát retry dồn cụm", en: "Observe synchronized retries" }, kind: "concept",
      body: { vi: "Với delay 100 ms cố định, cả năm thử lại cùng lúc. Bucket 20 ms bận nhất có 5 lượt.", en: "With a fixed 100 ms delay, all five retry together. The busiest 20 ms bucket holds five retries." },
      lines: [4], watch: { state: "Fixed 100 ms" }, verdict: "run", fit: "all",
      scene: {
        n1: { cls: "is-active" },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Rải lịch thử lại", en: "Spread the retries" }, kind: "step",
      body: { vi: "Full jitter chọn delay từ 0 đến dưới 100 ms trong fixture. Seed cố định giúp lặp lại.", en: "Full jitter picks a delay between 0 and just under 100 ms in the fixture. A fixed seed makes it reproducible." },
      lines: [6], watch: { state: "Full jitter" }, verdict: "run", fit: "all",
      scene: {
        n2: { cls: "is-active" },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge02: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "So mức dồn tải", en: "Compare concentration" }, kind: "answer",
      body: { vi: "So số lượt trong bucket đông nhất. Jitter có thể vẫn trùng bucket, vì mục tiêu là giảm đồng bộ.", en: "Compare retries in the heaviest bucket. Jitter can still produce collisions; it reduces synchronization." },
      lines: [8], watch: { state: "Peak bucket" }, verdict: "ac", fit: "all",
      scene: {
        n3: { cls: "is-good" },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge02: { p: 1 },
        edge13: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Giới hạn số lần thử", en: "Bound retry attempts" }, kind: "recap",
      body: { vi: "Chạy với seed khác. Với request có tác dụng phụ, chỉ retry khi hợp đồng xử lý được việc gửi lặp và deadline còn đủ.", en: "Run a new seed. Retry side-effecting operations only when their contract handles duplicates and the deadline allows it." },
      lines: [10], watch: { state: "Retry budget" }, verdict: "ac", fit: "all",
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
  scene.add("n0", { shape: shapes.block({ label: "5 clients", w: 106, h: 38 }), x: 0, y: 0, shadow: true });
  scene.add("n1", { shape: shapes.block({ label: "Fixed 100 ms", w: 136, h: 38 }), x: -1.58, y: 2.55, shadow: true });
  scene.add("n2", { shape: shapes.block({ label: "Full jitter", w: 126, h: 38 }), x: 1.58, y: 2.55, shadow: true });
  scene.add("n3", { shape: shapes.block({ label: "Peak bucket", w: 126, h: 38 }), x: -1.58, y: 5.1, shadow: true });
  scene.add("n4", { shape: shapes.block({ label: "Retry budget", w: 136, h: 38 }), x: 1.58, y: 5.1, shadow: true });
  scene.link("edge01", { from: "n0", to: "n1", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge02", { from: "n0", to: "n2", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge13", { from: "n1", to: "n3", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge24", { from: "n2", to: "n4", anchor: "center", arrow: true, bend: 0 });
}

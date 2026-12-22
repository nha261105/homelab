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
        clients: { text: "5 clients", cls: "is-active", delay: 640 },
        api: { text: "503 transient", cls: "is-bad", delay: 640 },
        timer: { text: "one retry each", cls: "is-active", delay: 640 },
        buckets: { text: "20 ms bins", cls: "is-active", delay: 640 },
        request: { p: 1, from: { p: 0 }, dur: 280 },
        failure: { p: 1, from: { p: 0 }, delay: 380, dur: 280 },
        requestPkt: { follow: "request", at: 0.95, from: { at: 0.14, o: 1 }, o: 0, dur: 300 },
        failurePkt: { follow: "failure", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, delay: 380, dur: 300, cls: "is-bad" },
      },
    },
    {
      title: { vi: "Quan sát retry dồn cụm", en: "Observe synchronized retries" }, kind: "concept",
      body: { vi: "Với delay 100 ms cố định, cả năm thử lại cùng lúc. Bucket 20 ms bận nhất có 5 lượt.", en: "With a fixed 100 ms delay, all five retry together. The busiest 20 ms bucket holds five retries." },
      lines: [4], watch: { state: "Fixed 100 ms" }, verdict: "run", fit: "all",
      scene: {
        clients: { text: "5 clients", cls: "is-active", delay: 640 },
        api: { text: "5 retries", cls: "is-warn", delay: 640 },
        timer: { text: "fixed 100 ms", cls: "is-warn", delay: 640 },
        buckets: { text: "5 @ 100 ms", cls: "is-warn", delay: 640 },
        request: { p: 1 },
        failure: { p: 1 },
        schedule: { p: 1, from: { p: 0 }, delay: 280, dur: 280 },
        retry: { p: 1, from: { p: 0 }, delay: 660, dur: 280, cls: "v-gt" },
        failurePkt: { follow: "failure", at: 0.95, from: { at: 0.14, o: 1 }, o: 0, dur: 300, cls: "is-bad" },
        delayPkt: { follow: "schedule", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, delay: 280, dur: 300 },
        retryPkt: { follow: "retry", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, delay: 660, dur: 300, cls: "is-warn" },
      },
    },
    {
      title: { vi: "Rải lịch thử lại", en: "Spread the retries" }, kind: "step",
      body: { vi: "Full jitter chọn delay từ 0 đến dưới 100 ms trong fixture. Seed cố định giúp lặp lại.", en: "Full jitter picks a delay between 0 and just under 100 ms in the fixture. A fixed seed makes it reproducible." },
      lines: [6], watch: { state: "Full jitter" }, verdict: "run", fit: "all",
      scene: {
        clients: { text: "5 clients", cls: "is-active", delay: 640 },
        api: { text: "5 retries", cls: "is-active", delay: 640 },
        timer: { text: "jitter 0–99 ms", cls: "is-active", delay: 640 },
        buckets: { text: "0, 59, 20, 24, 77", cls: "is-active", delay: 640 },
        schedule: { p: 1 },
        retry: { p: 1 },
        samples: { p: 1, from: { p: 0 }, delay: 280, dur: 280, cls: "v-lt" },
        samplePkt: { follow: "samples", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, delay: 280, dur: 300 },
        retryPkt: { follow: "retry", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, delay: 660, dur: 300 },
      },
    },
    {
      title: { vi: "So mức dồn tải", en: "Compare concentration" }, kind: "answer",
      body: { vi: "So số lượt trong bucket đông nhất. Jitter có thể vẫn trùng bucket, vì mục tiêu là giảm đồng bộ.", en: "Compare retries in the heaviest bucket. Jitter can still produce collisions; it reduces synchronization." },
      lines: [8], watch: { state: "Peak bucket" }, verdict: "ac", fit: "all",
      scene: {
        clients: { text: "5 clients", cls: "is-active", delay: 640 },
        api: { text: "5 retries", cls: "is-active", delay: 640 },
        timer: { text: "jitter 0–99 ms", cls: "is-active", delay: 640 },
        buckets: { text: "1, 2, 1, 1 · peak 2", cls: "is-good", delay: 640 },
        retry: { p: 1 },
        samples: { p: 1 },
        retryPkt: { follow: "retry", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, dur: 300 },
        samplePkt: { follow: "samples", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, delay: 380, dur: 300, cls: "is-good" },
      },
    },
    {
      title: { vi: "Giới hạn số lần thử", en: "Bound retry attempts" }, kind: "recap",
      body: { vi: "Chạy với seed khác. Với request có tác dụng phụ, chỉ retry khi hợp đồng xử lý được việc gửi lặp và deadline còn đủ.", en: "Run a new seed. Retry side-effecting operations only when their contract handles duplicates and the deadline allows it." },
      lines: [10], watch: { state: "Retry budget" }, verdict: "ac", fit: "all",
      scene: {
        clients: { text: "side-effecting call", cls: "is-active", delay: 640 },
        api: { text: "dedupe protected", cls: "is-active", delay: 640 },
        timer: { text: "max 1 retry", cls: "is-active", delay: 640 },
        buckets: { text: "deadline remains", cls: "is-active", delay: 640 },
        retry: { p: 1 },
        samples: { p: 1 },
        retryPkt: { follow: "retry", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, dur: 300 },
        samplePkt: { follow: "samples", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, delay: 380, dur: 300 },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("clients", { shape: shapes.browser({ w: 164, title: "CLIENTS", label: "5 clients" }), x: -2.7, y: 0, shadow: true });
  scene.add("api", { shape: shapes.entity({ icon: "api", title: "API", label: "503 transient", w: 215 }), x: 2.7, y: 0, shadow: true });
  scene.add("timer", { shape: shapes.entity({ icon: "retry", title: "RETRY TIMER", label: "one retry each", w: 190 }), x: -2.7, y: 6.8, shadow: true });
  scene.add("buckets", { shape: shapes.doc({ w: 218, title: "RETRY POLICY", label: "20 ms bins" }), x: 2.7, y: 6.8, shadow: true });
  scene.add("requestPkt", { shape: shapes.packet({ text: "GET" }), x: -2.7, y: 0, o: 0, at: 0.5 });
  scene.add("failurePkt", { shape: shapes.packet({ text: "503", icon: "alert" }), x: 2.7, y: 0, o: 0, at: 0.5 });
  scene.add("delayPkt", { shape: shapes.packet({ text: "100ms", icon: "clock" }), x: -2.7, y: 0, o: 0, at: 0.5 });
  scene.add("retryPkt", { shape: shapes.packet({ text: "retry", icon: "retry" }), x: -2.7, y: 6.8, o: 0, at: 0.5 });
  scene.add("samplePkt", { shape: shapes.packet({ text: "samples" }), x: -2.7, y: 6.8, o: 0, at: 0.5 });
  scene.link("request", { from: "clients", to: "api", anchor: "center", arrow: true, bend: 0.12 });
  scene.link("failure", { from: "api", to: "clients", anchor: "center", arrow: true, bend: -0.12 });
  scene.link("schedule", { from: "clients", to: "timer", anchor: "center", arrow: true, bend: 0.08 });
  scene.link("retry", { from: "timer", to: "api", anchor: "center", arrow: true, bend: 0.18 });
  scene.link("samples", { from: "timer", to: "buckets", anchor: "center", arrow: true, bend: 0.12 });
}

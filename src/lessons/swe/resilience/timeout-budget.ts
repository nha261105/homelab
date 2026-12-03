import type { Lesson } from "../../../lib/types";

export const lesson: Lesson = {
  track: "swe", topic: "resilience", slug: "timeout-budget",
  title: { vi: "Chia Timeout Budget", en: "Timeout budgets" },
  added: "2026-11-29",
  summary: { vi: "API nhận 500 ms tổng cộng. Deadline cần đi qua các lời gọi thay vì cấp lại thời lượng đầy đủ ở mỗi hop.", en: "The API gets 500 ms overall. Propagate the deadline instead of granting a fresh full duration at each hop." },
  level: "hard", minutes: 8, time: "Reliability", memory: "Deadline Propagation",
  goal: { vi: "Đối chiếu <code>Stock timeout</code>.", en: "Verify <code>Stock timeout</code>." },
  codeLang: "TypeScript",
  code: [
    "const start=0, deadline=start+500, afterApp=80, responseReserve=30;",
    "const remaining=deadline-afterApp;",
    "const stockTimeout=Math.max(0,remaining-responseReserve);",
    "console.log(remaining,stockTimeout);",
    "console.log(420&gt;stockTimeout?\"stock timeout\":\"stock response\");",
  ],
  watch: [{ key: "state", label: { vi: "Đang xét", en: "In focus" } }],
  practice: [
    { src: "AWS", name: "Timeouts, retries, and backoff with jitter", lv: "★☆☆", url: "https://builder.aws.com/content/3EumjoZascWd1oZiEgL8ORlv3qE/timeouts-retries-and-backoff-with-jitter" },
  ],
  sceneOptions: { unit: 62 },
  steps: [
    {
      title: { vi: "Đặt deadline cho toàn request", en: "Set one end-to-end deadline" }, kind: "problem",
      body: { vi: "API nhận 500 ms tổng cộng. Deadline cần đi qua các lời gọi thay vì cấp lại thời lượng đầy đủ ở mỗi hop.", en: "The API gets 500 ms overall. Propagate the deadline instead of granting a fresh full duration at each hop." },
      lines: [1], watch: { state: "500 ms" }, verdict: "run", fit: "all",
      scene: {
        n0: { cls: "is-active" },
        n1: { o: 0.58 },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
      },
    },
    {
      title: { vi: "Trừ thời gian đã dùng", en: "Subtract elapsed time" }, kind: "concept",
      body: { vi: "Sau phần xử lý 80 ms, ngân sách còn 420 ms cho cả gọi kho và gửi phản hồi.", en: "After 80 ms of app work, 420 ms remains for both stock lookup and response." },
      lines: [2], watch: { state: "App 80 ms" }, verdict: "run", fit: "all",
      scene: {
        n1: { cls: "is-active" },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Chừa ngân sách trả lời", en: "Reserve time for the reply" }, kind: "step",
      body: { vi: "Dành 30 ms để hoàn thành phản hồi. Lời gọi kho còn tối đa 390 ms.", en: "Reserve 30 ms to finish the response. The stock call gets up to 390 ms." },
      lines: [3], watch: { state: "Reserve 30 ms" }, verdict: "run", fit: "all",
      scene: {
        n2: { cls: "is-active" },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge12: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Dừng lời gọi quá chậm", en: "Cut off a slow downstream call" }, kind: "answer",
      body: { vi: "Kho cần 420 ms nên vượt giới hạn 390 ms. App dành phần còn lại cho phản hồi lỗi.", en: "A stock call requiring 420 ms exceeds its 390 ms limit. The app keeps its reserve for the error response." },
      lines: [4], watch: { state: "Stock timeout" }, verdict: "ac", fit: "all",
      scene: {
        n3: { cls: "is-good" },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge12: { p: 1 },
        edge23: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Đối chiếu thời gian thực", en: "Compare measured elapsed time" }, kind: "recap",
      body: { vi: "Đổi thời gian xử lý trong demo, rồi dùng downstream chậm và timeout thực để đo end-to-end.", en: "Vary the modeled processing time, then use a slow downstream and real timeout to measure end to end." },
      lines: [5], watch: { state: "Deadline" }, verdict: "ac", fit: "all",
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
  scene.add("n0", { shape: shapes.block({ label: "500 ms", w: 76, h: 38 }), x: -1.58, y: 0, shadow: true });
  scene.add("n1", { shape: shapes.block({ label: "App 80 ms", w: 106, h: 38 }), x: 1.58, y: 0, shadow: true });
  scene.add("n2", { shape: shapes.block({ label: "Reserve 30 ms", w: 146, h: 38 }), x: 1.58, y: 2.55, shadow: true });
  scene.add("n3", { shape: shapes.block({ label: "Stock timeout", w: 146, h: 38 }), x: -1.58, y: 2.55, shadow: true });
  scene.add("n4", { shape: shapes.block({ label: "Deadline", w: 96, h: 38 }), x: 0, y: 5.05, shadow: true });
  scene.link("edge01", { from: "n0", to: "n1", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge12", { from: "n1", to: "n2", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge23", { from: "n2", to: "n3", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge34", { from: "n3", to: "n4", anchor: "center", arrow: true, bend: 0 });
}

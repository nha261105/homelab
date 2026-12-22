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
        api: { text: "deadline=500ms", cls: "is-active", delay: 640 },
        stock: { text: "idle", cls: "is-active", delay: 640 },
        budget: { text: "total 500 ms", w: 180, cls: "is-active", delay: 640 },
        client: { text: "request", cls: "is-active", delay: 640 },
        request: { p: 1, from: { p: 0 }, dur: 280 },
        deadline: { p: 1, from: { p: 0 }, delay: 280, dur: 280 },
        requestPkt: { follow: "request", at: 0.95, from: { at: 0.14, o: 1 }, o: 0, dur: 300 },
        budgetPkt: { follow: "deadline", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, delay: 280, dur: 300 },
      },
    },
    {
      title: { vi: "Trừ thời gian đã dùng", en: "Subtract elapsed time" }, kind: "concept",
      body: { vi: "Sau phần xử lý 80 ms, ngân sách còn 420 ms cho cả gọi kho và gửi phản hồi.", en: "After 80 ms of app work, 420 ms remains for both stock lookup and response." },
      lines: [2], watch: { state: "App 80 ms" }, verdict: "run", fit: "all",
      scene: {
        api: { text: "elapsed=80ms", cls: "is-active", delay: 640 },
        stock: { text: "lookup pending", cls: "is-active", delay: 640 },
        budget: { text: "remaining 420 ms", w: 151, cls: "is-active", delay: 640 },
        client: { text: "request in flight", cls: "is-active", delay: 640 },
        request: { p: 1 },
        deadline: { p: 1, from: { p: 0 }, dur: 280 },
        downstream: { p: 1, from: { p: 0 }, delay: 280, dur: 280 },
        budgetPkt: { follow: "deadline", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, dur: 300 },
        remainingPkt: { follow: "downstream", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, delay: 280, dur: 300 },
      },
    },
    {
      title: { vi: "Chừa ngân sách trả lời", en: "Reserve time for the reply" }, kind: "step",
      body: { vi: "Dành 30 ms để hoàn thành phản hồi. Lời gọi kho còn tối đa 390 ms.", en: "Reserve 30 ms to finish the response. The stock call gets up to 390 ms." },
      lines: [3], watch: { state: "Reserve 30 ms" }, verdict: "run", fit: "all",
      scene: {
        api: { text: "reserve=30ms", cls: "is-active", delay: 640 },
        stock: { text: "timeout=390ms", cls: "is-active", delay: 640 },
        budget: { text: "stock max 390 ms", w: 140, cls: "is-active", delay: 640 },
        client: { text: "request in flight", cls: "is-active", delay: 640 },
        request: { p: 1 },
        deadline: { p: 1 },
        downstream: { p: 1, from: { p: 0 }, dur: 280 },
        timeoutPkt: { follow: "downstream", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, dur: 300 },
      },
    },
    {
      title: { vi: "Dừng lời gọi quá chậm", en: "Cut off a slow downstream call" }, kind: "answer",
      body: { vi: "Kho cần 420 ms nên vượt giới hạn 390 ms. App dành phần còn lại cho phản hồi lỗi.", en: "A stock call requiring 420 ms exceeds its 390 ms limit. The app keeps its reserve for the error response." },
      lines: [4], watch: { state: "Stock timeout" }, verdict: "ac", fit: "all",
      scene: {
        api: { text: "preserve 30ms", cls: "is-active", delay: 640 },
        stock: { text: "420ms > 390ms", cls: "is-bad", delay: 640 },
        budget: { text: "30 ms reserved", w: 11, cls: "is-active", delay: 640 },
        client: { text: "error response", cls: "is-warn", delay: 640 },
        timeout: { p: 1, from: { p: 0 }, dur: 280, cls: "v-gt" },
        response: { p: 1, from: { p: 0 }, delay: 380, dur: 280 },
        timeoutPkt: { follow: "timeout", at: 0.95, from: { at: 0.14, o: 1 }, o: 0, dur: 300, cls: "is-bad" },
        errorPkt: { follow: "response", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, delay: 380, dur: 300, cls: "is-warn" },
      },
    },
    {
      title: { vi: "Đối chiếu thời gian thực", en: "Compare measured elapsed time" }, kind: "recap",
      body: { vi: "Đổi thời gian xử lý trong demo, rồi dùng downstream chậm và timeout thực để đo end-to-end.", en: "Vary the modeled processing time, then use a slow downstream and real timeout to measure end to end." },
      lines: [5], watch: { state: "Deadline" }, verdict: "ac", fit: "all",
      scene: {
        api: { text: "elapsed tracked", cls: "is-active", delay: 640 },
        stock: { text: "real timeout", cls: "is-warn", delay: 640 },
        budget: { text: "stock cap 390 ms", w: 140, cls: "is-active", delay: 640 },
        client: { text: "measured", cls: "is-active", delay: 640 },
        downstream: { p: 1 },
        timeout: { p: 1 },
        response: { p: 1 },
        measurePkt: { follow: "response", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, dur: 300 },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("api", { shape: shapes.entity({ icon: "api", title: "API", label: "deadline=500ms", w: 202 }), x: -2.7, y: 0, shadow: true });
  scene.add("stock", { shape: shapes.server({ w: 190, title: "STOCK", label: "idle" }), x: 2.7, y: 0, shadow: true });
  scene.add("budget", { shape: shapes.bar({ maxW: 180, label: "total 500 ms" }), x: -2.7, y: 6.8, shadow: true, w: 180 });
  scene.add("client", { shape: shapes.browser({ w: 220, title: "CLIENT", label: "request" }), x: 2.7, y: 6.8, shadow: true });
  scene.add("requestPkt", { shape: shapes.packet({ text: "500ms", icon: "clock" }), x: 2.7, y: 6.8, o: 0, at: 0.5 });
  scene.add("budgetPkt", { shape: shapes.packet({ text: "deadline", icon: "clock" }), x: -2.7, y: 0, o: 0, at: 0.5 });
  scene.add("remainingPkt", { shape: shapes.packet({ text: "420ms", icon: "clock" }), x: -2.7, y: 0, o: 0, at: 0.5 });
  scene.add("timeoutPkt", { shape: shapes.packet({ text: "390ms", icon: "clock" }), x: -2.7, y: 0, o: 0, at: 0.5 });
  scene.add("errorPkt", { shape: shapes.packet({ text: "error", icon: "alert" }), x: -2.7, y: 0, o: 0, at: 0.5 });
  scene.add("measurePkt", { shape: shapes.packet({ text: "response", icon: "doc" }), x: -2.7, y: 0, o: 0, at: 0.5 });
  scene.link("request", { from: "client", to: "api", anchor: "center", arrow: true, bend: -0.16 });
  scene.link("response", { from: "api", to: "client", anchor: "center", arrow: true, bend: 0.16 });
  scene.link("deadline", { from: "api", to: "budget", anchor: "center", arrow: true, bend: 0.1 });
  scene.link("downstream", { from: "api", to: "stock", anchor: "center", arrow: true, bend: 0.12 });
  scene.link("timeout", { from: "stock", to: "api", anchor: "center", arrow: true, bend: -0.12 });
}

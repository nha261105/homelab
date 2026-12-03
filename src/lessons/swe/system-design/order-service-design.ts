import type { Lesson } from "../../../lib/types";

export const lesson: Lesson = {
  track: "swe", topic: "system-design", slug: "order-service-design",
  title: { vi: "System Design từ yêu cầu đến kiến trúc", en: "From requirements to system design" },
  added: "2026-11-29",
  summary: { vi: "API tạo đơn nhắm 200 ms và 100 RPS ở peak. Thông báo có mục tiêu giao riêng sau khi tạo đơn.", en: "The order API targets 200 ms and 100 peak RPS. Notification has a separate delivery objective." },
  level: "hard", minutes: 8, time: "System Design", memory: "ADR Worksheet",
  goal: { vi: "Đối chiếu <code>Choose queue</code>.", en: "Verify <code>Choose queue</code>." },
  codeLang: "TypeScript",
  code: [
    "const peakRps=100, dbMs=80, sendMs=170, enqueueMs=10;",
    "const designs=[",
    "  {name:\"inline\",response:dbMs+sendMs,notificationsPerSecond:peakRps},",
    "  {name:\"queued\",response:dbMs+enqueueMs,notificationsPerSecond:peakRps}",
    "];",
    "for(const design of designs)",
    "  console.log(design.name,design.response,design.response&lt;=200?\"meets model\":\"misses model\");",
    "console.log(\"worker target\",peakRps,\"jobs/s before headroom\");",
  ],
  watch: [{ key: "state", label: { vi: "Đang xét", en: "In focus" } }],
  practice: [
    { src: "Google SRE", name: "Non-Abstract Large System Design", lv: "★☆☆", url: "https://sre.google/workbook/non-abstract-design/" },
  ],
  sceneOptions: { unit: 62 },
  steps: [
    {
      title: { vi: "Chốt tải và hai mục tiêu", en: "Set traffic and two goals" }, kind: "problem",
      body: { vi: "API tạo đơn nhắm 200 ms và 100 RPS ở peak. Thông báo có mục tiêu giao riêng sau khi tạo đơn.", en: "The order API targets 200 ms and 100 peak RPS. Notification has a separate delivery objective." },
      lines: [1], watch: { state: "100 peak RPS" }, verdict: "run", fit: "all",
      scene: {
        n0: { cls: "is-active" },
        n1: { o: 0.58 },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
      },
    },
    {
      title: { vi: "Tính đường đồng bộ", en: "Estimate the inline path" }, kind: "concept",
      body: { vi: "DB 80 ms cộng gửi 170 ms thành 250 ms trong model tuần tự, vượt mục tiêu 200.", en: "An 80 ms write plus a 170 ms send yields 250 ms in the sequential model, above the 200 ms target." },
      lines: [3], watch: { state: "Inline 250 ms" }, verdict: "run", fit: "all",
      scene: {
        n1: { cls: "is-active" },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Tính đường tách Worker", en: "Estimate the queued path" }, kind: "step",
      body: { vi: "DB 80 ms cộng enqueue 10 ms thành 90 ms. Worker cần theo kịp 100 job/giây trước khi tính headroom.", en: "An 80 ms write plus 10 ms to enqueue gives 90 ms. The worker must keep up with 100 jobs per second before headroom." },
      lines: [5], watch: { state: "Queued 90 ms" }, verdict: "run", fit: "all",
      scene: {
        n2: { cls: "is-active" },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge02: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Chốt luồng dữ liệu và lỗi", en: "Decide the data and failure flow" }, kind: "answer",
      body: { vi: "Với Queue, Client nhận kết quả tạo đơn sớm hơn trong mô hình. Outbox, retry và dedupe đảm bảo có đường xử lý lỗi gửi.", en: "With a queue the client gets order creation sooner in the model. Outbox, retry, and deduplication provide a path for send failures." },
      lines: [7], watch: { state: "Choose queue" }, verdict: "ac", fit: "all",
      scene: {
        n3: { cls: "is-good" },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge02: { p: 1 },
        edge13: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Viết quyết định có điều kiện", en: "Write a conditional decision" }, kind: "recap",
      body: { vi: "Ghi hai sơ đồ và lý do chọn, đồng thời đặt mốc xem xét lại khi backlog hoặc latency vượt SLO đo được.", en: "Draw both paths and record the rationale, with a trigger to revisit when measured backlog or latency exceeds its objective." },
      lines: [8], watch: { state: "ADR" }, verdict: "ac", fit: "all",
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
  scene.add("n0", { shape: shapes.block({ label: "100 peak RPS", w: 136, h: 38 }), x: 0, y: 0, shadow: true });
  scene.add("n1", { shape: shapes.block({ label: "Inline 250 ms", w: 146, h: 38 }), x: -1.58, y: 2.55, shadow: true });
  scene.add("n2", { shape: shapes.block({ label: "Queued 90 ms", w: 136, h: 38 }), x: 1.58, y: 2.55, shadow: true });
  scene.add("n3", { shape: shapes.block({ label: "Choose queue", w: 136, h: 38 }), x: -1.58, y: 5.1, shadow: true });
  scene.add("n4", { shape: shapes.block({ label: "ADR", w: 64, h: 38 }), x: 1.58, y: 5.1, shadow: true });
  scene.link("edge01", { from: "n0", to: "n1", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge02", { from: "n0", to: "n2", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge13", { from: "n1", to: "n3", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge24", { from: "n2", to: "n4", anchor: "center", arrow: true, bend: 0 });
}

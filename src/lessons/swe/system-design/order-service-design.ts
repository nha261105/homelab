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
  legend: [
    { cls: "acc", label: { vi: "đang xét", en: "in focus" } },
    { cls: "tle", label: { vi: "chậm / gửi lại", en: "slow / retrying" } },
    { cls: "ac", label: { vi: "đạt mục tiêu", en: "meets target" } },
  ],
  entrance: ["client", "api", "db", "queue", "worker", "notify"],
  steps: [
    {
      title: { vi: "Chốt tải và hai mục tiêu", en: "Set traffic and two goals" }, kind: "problem",
      body: { vi: "API tạo đơn nhắm 200 ms và 100 RPS ở peak. Thông báo có mục tiêu giao riêng sau khi tạo đơn.", en: "The order API targets 200 ms and 100 peak RPS. Notification has a separate delivery objective." },
      lines: [1], watch: { state: "100 peak RPS" }, verdict: "run", fit: "all",
      scene: {
        client: { text: "100 RPS", cls: "is-active" },
        api: { cls: "is-active", delay: 280 },
        db: { text: "orders" },
        queue: { text: "—", sub: "", o: 0.55 },
        worker: { text: "—", o: 0.55 },
        notify: { text: "send", sub: "own SLO", cls: "is-active", delay: 640 },
        budget: { w: 200, text: "goal: 200 ms", cls: "is-active" },
        c2a: { p: 1, from: { p: 0 }, dur: 280 },
        reqPacket: { follow: "c2a", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, dur: 300 },
      },
    },
    {
      title: { vi: "Tính đường đồng bộ", en: "Estimate the inline path" }, kind: "concept",
      body: { vi: "DB 80 ms cộng gửi 170 ms thành 250 ms trong model tuần tự, vượt mục tiêu 200.", en: "An 80 ms write plus a 170 ms send yields 250 ms in the sequential model, above the 200 ms target." },
      lines: [3], watch: { state: "Inline 250 ms" }, verdict: "run", fit: "all",
      scene: {
        client: { text: "waiting", cls: "is-warn", delay: 640 },
        api: { cls: "is-active" },
        db: { text: "80 ms", cls: "is-active", delay: 200 },
        queue: { text: "—", sub: "", o: 0.55 },
        worker: { text: "—", o: 0.55 },
        notify: { text: "send", sub: "170 ms", cls: "is-warn", delay: 640 },
        budget: { w: 250, from: { w: 80 }, delay: 420, dur: 480, text: "80 + 170 = 250 ms", cls: "is-warn" },
        c2a: { p: 1 },
        a2db: { p: 1, from: { p: 0 }, dur: 280 },
        a2n: { p: 1, from: { p: 0 }, delay: 360, dur: 300, cls: "v-lt" },
        writePacket: { follow: "a2db", at: 0.95, from: { at: 0.14, o: 1 }, o: 0, dur: 300 },
        sendPacket: { follow: "a2n", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, dur: 300, delay: 420, cls: "is-warn" },
      },
    },
    {
      title: { vi: "Tính đường tách Worker", en: "Estimate the queued path" }, kind: "step",
      body: { vi: "DB 80 ms cộng enqueue 10 ms thành 90 ms. Worker cần theo kịp 100 job/giây trước khi tính headroom.", en: "An 80 ms write plus 10 ms to enqueue gives 90 ms. The worker must keep up with 100 jobs per second before headroom." },
      lines: [5], watch: { state: "Queued 90 ms" }, verdict: "run", fit: "all",
      scene: {
        client: { text: "100 RPS" },
        api: { cls: "is-active" },
        db: { text: "80 ms", cls: "is-active" },
        queue: { text: "job", sub: "+10 ms", cls: "is-active", delay: 640 },
        worker: { text: "100 jobs/s", cls: "is-active", delay: 900 },
        notify: { text: "send", sub: "170 ms" },
        budget: { w: 90, from: { w: 250 }, delay: 420, dur: 480, text: "80 + 10 = 90 ms", cls: "is-good" },
        c2a: { p: 1 },
        a2db: { p: 1 },
        a2q: { p: 1, from: { p: 0 }, delay: 320, dur: 300 },
        q2w: { p: 1, from: { p: 0 }, delay: 640, dur: 280 },
        w2n: { p: 1, from: { p: 0 }, delay: 800, dur: 280 },
        writePacket: { follow: "a2db", at: 0.95, from: { at: 0.14, o: 1 }, o: 0, dur: 300 },
        jobPacket: { follow: "a2q", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, dur: 300, delay: 420 },
      },
    },
    {
      title: { vi: "Chốt luồng dữ liệu và lỗi", en: "Decide the data and failure flow" }, kind: "answer",
      body: { vi: "Với Queue, Client nhận kết quả tạo đơn sớm hơn trong mô hình. Outbox, retry và dedupe đảm bảo có đường xử lý lỗi gửi.", en: "With a queue the client gets order creation sooner in the model. Outbox, retry, and deduplication provide a path for send failures." },
      lines: [7], watch: { state: "Choose queue" }, verdict: "ac", fit: "all",
      scene: {
        client: { text: "created", cls: "is-good", delay: 640 },
        api: { cls: "is-good" },
        db: { text: "order+outbox", cls: "is-active" },
        queue: { text: "event", sub: "outbox relay", cls: "is-active", delay: 420 },
        worker: { text: "retry+dedupe", cls: "is-active", delay: 640 },
        notify: { text: "send", sub: "send failed", cls: "is-warn", delay: 900, fx: "shake" },
        budget: { w: 90, text: "80 + 10 = 90 ms", cls: "is-good" },
        a2c: { p: 1, from: { p: 0 }, delay: 320, dur: 300, cls: "v-eq" },
        a2db: { p: 1 },
        db2q: { p: 1, from: { p: 0 }, dur: 300 },
        q2w: { p: 1 },
        w2n: { p: 1, cls: "v-lt" },
        replyPacket: { follow: "a2c", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, dur: 300, delay: 420, cls: "is-good" },
        jobPacket: { follow: "db2q", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, dur: 300 },
        retryPacket: { follow: "w2n", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, dur: 300, delay: 700, cls: "is-warn" },
      },
    },
    {
      title: { vi: "Viết quyết định có điều kiện", en: "Write a conditional decision" }, kind: "recap",
      body: { vi: "Ghi hai sơ đồ và lý do chọn, đồng thời đặt mốc xem xét lại khi backlog hoặc latency vượt SLO đo được.", en: "Draw both paths and record the rationale, with a trigger to revisit when measured backlog or latency exceeds its objective." },
      lines: [8], watch: { state: "ADR" }, verdict: "ac", fit: "all",
      scene: {
        client: { text: "100 RPS" },
        api: {},
        db: { text: "order+outbox" },
        queue: { text: "watch lag", sub: "backlog", cls: "is-active" },
        worker: { text: "retry+dedupe" },
        notify: { text: "send", sub: "own SLO" },
        budget: { w: 90, text: "queued: 90 ms", cls: "is-good" },
        adr: { o: 1, cls: "is-good", delay: 420, from: { z: 0.8, o: 0 }, ease: "drop", land: true },
        c2a: { p: 1 },
        a2db: { p: 1 },
        db2q: { p: 1, cls: "v-eq" },
        q2w: { p: 1, cls: "v-eq" },
        w2n: { p: 1, cls: "v-eq" },
        a2n: { p: 1, from: { p: 0 }, dur: 360, o: 0.45, cls: "v-lt" },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("client", { shape: shapes.browser({ label: "100 RPS" }), x: -4.8, y: 0, shadow: true });
  scene.add("api", { shape: shapes.entity({ icon: "api", title: "ORDER API", label: "POST /orders" }), x: 0, y: 0, shadow: true });
  scene.add("db", { shape: shapes.db({ title: "DATABASE", label: "orders" }), x: 4.8, y: 0, shadow: true });
  scene.add("queue", { shape: shapes.queue({ title: "QUEUE", label: "—", sub: "", slots: 4 }), x: 4.8, y: 6.5, shadow: true });
  scene.add("worker", { shape: shapes.entity({ icon: "cpu", title: "WORKER", label: "—", w: 176 }), x: 0, y: 6.5, shadow: true });
  scene.add("notify", { shape: shapes.entity({ icon: "bell", title: "NOTIFY", label: "send", sub: "own SLO" }), x: -4.8, y: 6.5, shadow: true });
  scene.add("budget", { shape: shapes.bar({ maxW: 250, label: "goal: 200 ms" }), x: 0, y: -3.2, w: 200 });
  scene.add("adr", { shape: shapes.doc({ title: "ADR: QUEUED", label: "revisit: lag > SLO", w: 174 }), x: -4.8, y: -3.2, o: 0, shadow: true });
  scene.add("reqPacket", { shape: shapes.packet({ text: "POST" }), x: -4.8, y: 0, o: 0, at: 0.5 });
  scene.add("replyPacket", { shape: shapes.packet({ text: "201" }), x: 0, y: 0, o: 0, at: 0.5 });
  scene.add("writePacket", { shape: shapes.packet({ text: "INSERT" }), x: 0, y: 0, o: 0, at: 0.5 });
  scene.add("sendPacket", { shape: shapes.packet({ text: "send" }), x: 0, y: 0, o: 0, at: 0.5 });
  scene.add("jobPacket", { shape: shapes.packet({ text: "job" }), x: 0, y: 0, o: 0, at: 0.5 });
  scene.add("retryPacket", { shape: shapes.packet({ text: "retry" }), x: 0, y: 6.5, o: 0, at: 0.5 });
  scene.link("c2a", { from: "client", to: "api", anchor: "center", arrow: true, bend: 0.24 });
  scene.link("a2c", { from: "api", to: "client", anchor: "center", arrow: true, bend: 0.24 });
  scene.link("a2db", { from: "api", to: "db", anchor: "center", arrow: true, bend: 0.1 });
  scene.link("a2n", { from: "api", to: "notify", anchor: "center", arrow: true, bend: 0.06 });
  scene.link("a2q", { from: "api", to: "queue", anchor: "center", arrow: true, bend: -0.06 });
  scene.link("db2q", { from: "db", to: "queue", anchor: "center", arrow: true, bend: 0.1 });
  scene.link("q2w", { from: "queue", to: "worker", anchor: "center", arrow: true, bend: 0.1 });
  scene.link("w2n", { from: "worker", to: "notify", anchor: "center", arrow: true, bend: 0.1 });
}

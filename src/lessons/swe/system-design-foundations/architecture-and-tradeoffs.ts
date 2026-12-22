import type { Lesson } from "../../../lib/types";

const sent = (follow: string, delay = 0, extra = {}) => ({ follow, at: 0.95, from: { at: 0.14, o: 1 }, o: 0, dur: 300, delay, ...extra });
const held = (follow: string, delay = 0, extra = {}) => ({ follow, at: 0.55, from: { at: 0.14, o: 0 }, o: 1, dur: 300, delay, ...extra });

export const lesson: Lesson = {
  track: "swe", topic: "system-design-foundations", slug: "architecture-and-tradeoffs",
  title: { vi: "Architecture và Trade-off", en: "Architecture and trade-offs" },
  added: "2026-11-29",
  summary: { vi: "API nhận 100 đơn mỗi giây. Mỗi đơn đã commit sinh một Notification Job. So hai cách chạy API và Worker.", en: "The API accepts 100 orders per second. Every committed order creates one notification job. Compare two ways to run the API and worker." },
  level: "medium", minutes: 8, time: "System Design", memory: "Failure Isolation",
  goal: { vi: "Đối chiếu <code>0 vs 100 RPS</code>.", en: "Verify <code>0 vs 100 RPS</code>." },
  codeLang: "TypeScript",
  code: [
    "const ordersRps=100, apiCapacity=120, workerCapacity=50;",
    "function duringWorkerFault(sharedProcess: boolean) {",
    "  const served=sharedProcess ? 0 : Math.min(ordersRps,apiCapacity);",
    "  return {served,queued:served}; // one notification job per accepted order",
    "}",
    "console.log(duringWorkerFault(true));",
    "console.log(duringWorkerFault(false));",
    "console.log(\"workers for steady load:\",Math.ceil(ordersRps/workerCapacity));",
  ],
  watch: [{ key: "state", label: { vi: "Đang xét", en: "In focus" } }],
  practice: [
    { src: "Google SRE", name: "Non-Abstract Large System Design", lv: "★☆☆", url: "https://sre.google/workbook/non-abstract-design/" },
  ],
  sceneOptions: { unit: 62 },
  legend: [
    { cls: "acc", label: { vi: "đang chạy", en: "running" } },
    { cls: "tle", label: { vi: "tồn đọng", en: "backlog" } },
    { cls: "wa", label: { vi: "dừng", en: "stopped" } },
    { cls: "ac", label: { vi: "đủ năng lực", en: "keeps up" } },
  ],
  entrance: ["client", "api", "db", "queue", "worker"],
  steps: [
    {
      title: { vi: "Đặt bài toán phân ranh giới", en: "Define the service boundary" }, kind: "problem",
      body: { vi: "API nhận 100 đơn mỗi giây. Mỗi đơn đã commit sinh một Notification Job. So hai cách chạy API và Worker.", en: "The API accepts 100 orders per second. Every committed order creates one notification job. Compare two ways to run the API and worker." },
      lines: [1], watch: { state: "API + Worker" }, verdict: "run", fit: "all",
      scene: {
        client: { cls: "is-active", text: "POST /orders" },
        api: { cls: "is-active", text: "API" },
        db: { text: "Orders" },
        queue: { text: "1 job / order" },
        worker: { text: "notify" },
        worker2: { o: 0 },
        sum: { text: "100 orders/s", o: 1 },
        request: { p: 1 }, orderWrite: { p: 1, from: { p: 0 }, delay: 280 }, enqueue: { p: 1, from: { p: 0 }, delay: 560 }, deliver: { p: 1, from: { p: 0 }, delay: 840 },
        requestPkt: sent("request"),
        orderPkt: sent("orderWrite", 300, { text: "order" }),
        jobPkt: held("enqueue", 640, { text: "job" }),
        replyPkt: { text: "201", o: 0 },
        deliveryPkt: { o: 0 },
      },
    },
    {
      title: { vi: "Chia sẻ cùng tiến trình", en: "Share one process" }, kind: "concept",
      body: { vi: "Ở mô hình chung Process, lỗi làm Process dừng sẽ mất cả API lẫn Worker cho tới khi restart.", en: "In the shared-process design, a process-ending fault takes down both the API and worker until restart." },
      lines: [2, 3], watch: { state: "One process" }, verdict: "run", fit: "all",
      scene: {
        client: { cls: "is-warn", text: "0 served", delay: 640 },
        api: { cls: "is-bad", text: "API + Worker", delay: 280, fx: "shake" },
        db: { text: "healthy" },
        queue: { cls: "is-warn", text: "no intake", delay: 640 },
        worker: { text: "notify", o: 0 },
        worker2: { o: 0 },
        sum: { cls: "is-bad", text: "1 process = 1 fault", o: 1, delay: 900 },
        request: { p: 1, cls: "v-lt" },
        requestPkt: held("request", 0, { cls: "is-bad" }),
        orderPkt: { text: "order", o: 0 },
        jobPkt: { text: "job", o: 0 },
        replyPkt: { text: "201", o: 0 },
        deliveryPkt: { o: 0 },
      },
    },
    {
      title: { vi: "Tách ranh giới lỗi", en: "Isolate the worker failure" }, kind: "step",
      body: { vi: "Khi chỉ Worker riêng bị dừng, API còn phục vụ nếu DB và Queue bền vững vẫn sẵn sàng. Backlog tăng theo số job đã nhận.", en: "When only a separate worker stops, the API remains available if the database and durable queue are healthy. Backlog grows with accepted jobs." },
      lines: [3, 4], watch: { state: "Separate worker" }, verdict: "run", fit: "all",
      scene: {
        client: { cls: "is-active", text: "POST /orders" },
        api: { cls: "is-active", text: "API" },
        db: { text: "healthy" },
        queue: { cls: "is-warn", text: "backlog ↑", delay: 640, fx: "pulse" },
        worker: { cls: "is-bad", text: "stopped", fx: "shake" },
        worker2: { o: 0 },
        sum: { text: "API still serves", o: 1, delay: 900 },
        request: { p: 1 }, reply: { p: 1, from: { p: 0 }, delay: 560 }, orderWrite: { p: 1 }, enqueue: { p: 1 }, deliver: { p: 1, cls: "v-lt" },
        requestPkt: sent("request"),
        orderPkt: sent("orderWrite", 300, { text: "order" }),
        jobPkt: held("enqueue", 600, { text: "job" }),
        replyPkt: held("reply", 640, { text: "201" }),
        deliveryPkt: { o: 0 },
      },
    },
    {
      title: { vi: "Tính ảnh hưởng lên API", en: "Quantify the API impact" }, kind: "answer",
      body: { vi: "Demo xét một giây lỗi. Chung Process xử lý 0 đơn, tách Process xử lý 100 và có thêm 100 job chờ.", en: "The model considers one second of failure. A shared process serves zero orders. Separate processes serve 100 and add 100 queued jobs." },
      lines: [6, 7], watch: { state: "0 vs 100 RPS" }, verdict: "ac", fit: "all",
      scene: {
        client: { cls: "is-active", text: "100 served" },
        api: { cls: "is-active", text: "API" },
        db: { text: "+100 orders", delay: 280 },
        queue: { cls: "is-warn", text: "+100 jobs", delay: 640, fx: "pulse" },
        worker: { cls: "is-bad", text: "stopped" },
        worker2: { o: 0 },
        sum: { text: "shared: 0 · split: 100", o: 1, delay: 900 },
        request: { p: 1 }, reply: { p: 1 }, orderWrite: { p: 1 }, enqueue: { p: 1 }, deliver: { p: 1, cls: "v-lt" },
        requestPkt: { o: 0 },
        orderPkt: held("orderWrite", 0, { text: "×100" }),
        jobPkt: held("enqueue", 380, { text: "×100" }),
        replyPkt: held("reply", 600, { text: "201" }),
        deliveryPkt: { o: 0 },
      },
    },
    {
      title: { vi: "Chọn scale và chi phí", en: "Compare scaling and cost" }, kind: "recap",
      body: { vi: "Với 50 job/giây mỗi Worker cần ít nhất hai Worker để theo kịp. Khi tách, tính thêm headroom, Queue và chi phí theo dõi backlog.", en: "At 50 jobs per second per worker, at least two workers keep up. With separation, also budget headroom, the queue, and backlog monitoring." },
      lines: [1, 8], watch: { state: "2 workers" }, verdict: "ac", fit: "all",
      scene: {
        client: { cls: "is-active", text: "100 served" },
        api: { cls: "is-active", text: "API" },
        db: { text: "Orders" },
        queue: { text: "monitored" },
        worker: { cls: "is-good", text: "50 jobs/s", delay: 640 },
        worker2: { cls: "is-good", text: "50 jobs/s", o: 1, from: { o: 0, s: 0.7 }, delay: 280, dur: 300 },
        sum: { cls: "is-good", text: "⌈100 / 50⌉ = 2 workers", o: 1, delay: 900 },
        request: { p: 1 }, reply: { p: 1 }, orderWrite: { p: 1 }, enqueue: { p: 1 }, deliver: { p: 1, cls: "v-eq" }, deliver2: { p: 1, from: { p: 0 }, delay: 380, cls: "v-eq" },
        requestPkt: { o: 0 },
        orderPkt: { text: "order", o: 0 },
        jobPkt: { text: "job", o: 0 },
        replyPkt: { text: "201", o: 0 },
        deliveryPkt: held("deliver", 500, { cls: "is-good" }),
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("client", { shape: shapes.browser({ w: 148, label: "POST /orders" }), x: -4.7, y: 0, shadow: true });
  scene.add("api", { shape: shapes.entity({ icon: "container", title: "PROCESS", label: "API", w: 176 }), x: 0, y: 0, shadow: true });
  scene.add("db", { shape: shapes.db({ title: "ORDERS", label: "Orders" }), x: 4.7, y: 0, shadow: true });
  scene.add("queue", { shape: shapes.queue({ w: 160, title: "QUEUE", label: "1 job / order" }), x: 0, y: 6.6, shadow: true });
  scene.add("worker", { shape: shapes.entity({ icon: "cpu", title: "WORKER", label: "notify" }), x: 4.7, y: 6.6, shadow: true });
  scene.add("worker2", { shape: shapes.entity({ icon: "cpu", title: "WORKER", label: "50 jobs/s" }), x: -4.7, y: 6.6, o: 0, shadow: true });
  scene.add("sum", { shape: shapes.pill({ text: "100 orders/s" }), x: 0, y: -3.8 });
  scene.add("requestPkt", { shape: shapes.packet({ text: "POST" }), x: -4.7, y: 0, o: 0, at: 0.5 });
  scene.add("orderPkt", { shape: shapes.packet({ text: "order" }), x: 0, y: 0, o: 0, at: 0.5 });
  scene.add("jobPkt", { shape: shapes.packet({ text: "job" }), x: 0, y: 0, o: 0, at: 0.5 });
  scene.add("replyPkt", { shape: shapes.packet({ text: "201" }), x: 0, y: 0, o: 0, at: 0.5 });
  scene.add("deliveryPkt", { shape: shapes.packet({ text: "job" }), x: 0, y: 6.6, o: 0, at: 0.5 });
  scene.link("request", { from: "client", to: "api", anchor: "center", arrow: true, bend: 0.3 });
  scene.link("reply", { from: "api", to: "client", anchor: "center", arrow: true, bend: 0.3 });
  scene.link("orderWrite", { from: "api", to: "db", anchor: "center", arrow: true, bend: 0.14 });
  scene.link("enqueue", { from: "api", to: "queue", anchor: "center", arrow: true, bend: 0.1 });
  scene.link("deliver", { from: "queue", to: "worker", anchor: "center", arrow: true, bend: 0.14 });
  scene.link("deliver2", { from: "queue", to: "worker2", anchor: "center", arrow: true, bend: -0.14 });
}

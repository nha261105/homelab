import type { Lesson } from "../../../lib/types";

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
  steps: [
    {
      title: { vi: "Đặt bài toán phân ranh giới", en: "Define the service boundary" }, kind: "problem",
      body: { vi: "API nhận 100 đơn mỗi giây. Mỗi đơn đã commit sinh một Notification Job. So hai cách chạy API và Worker.", en: "The API accepts 100 orders per second. Every committed order creates one notification job. Compare two ways to run the API and worker." },
      lines: [1], watch: { state: "API + Worker" }, verdict: "run", fit: "all",
      scene: {
        n0: { cls: "is-active" },
        n1: { o: 0.58 },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
      },
    },
    {
      title: { vi: "Chia sẻ cùng tiến trình", en: "Share one process" }, kind: "concept",
      body: { vi: "Ở mô hình chung Process, lỗi làm Process dừng sẽ mất cả API lẫn Worker cho tới khi restart.", en: "In the shared-process design, a process-ending fault takes down both the API and worker until restart." },
      lines: [2, 3], watch: { state: "One process" }, verdict: "run", fit: "all",
      scene: {
        n1: { cls: "is-active" },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Tách ranh giới lỗi", en: "Isolate the worker failure" }, kind: "step",
      body: { vi: "Khi chỉ Worker riêng bị dừng, API còn phục vụ nếu DB và Queue bền vững vẫn sẵn sàng. Backlog tăng theo số job đã nhận.", en: "When only a separate worker stops, the API remains available if the database and durable queue are healthy. Backlog grows with accepted jobs." },
      lines: [3, 4], watch: { state: "Separate worker" }, verdict: "run", fit: "all",
      scene: {
        n2: { cls: "is-active" },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge02: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Tính ảnh hưởng lên API", en: "Quantify the API impact" }, kind: "answer",
      body: { vi: "Demo xét một giây lỗi. Chung Process xử lý 0 đơn, tách Process xử lý 100 và có thêm 100 job chờ.", en: "The model considers one second of failure. A shared process serves zero orders. Separate processes serve 100 and add 100 queued jobs." },
      lines: [6, 7], watch: { state: "0 vs 100 RPS" }, verdict: "ac", fit: "all",
      scene: {
        n3: { cls: "is-good" },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge02: { p: 1 },
        edge13: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Chọn scale và chi phí", en: "Compare scaling and cost" }, kind: "recap",
      body: { vi: "Với 50 job/giây mỗi Worker cần ít nhất hai Worker để theo kịp. Khi tách, tính thêm headroom, Queue và chi phí theo dõi backlog.", en: "At 50 jobs per second per worker, at least two workers keep up. With separation, also budget headroom, the queue, and backlog monitoring." },
      lines: [1, 8], watch: { state: "2 workers" }, verdict: "ac", fit: "all",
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
  scene.add("n0", { shape: shapes.block({ label: "API + Worker", w: 136, h: 38 }), x: 0, y: 0, shadow: true });
  scene.add("n1", { shape: shapes.block({ label: "One process", w: 126, h: 38 }), x: -1.58, y: 2.55, shadow: true });
  scene.add("n2", { shape: shapes.block({ label: "Separate worker", w: 166, h: 38 }), x: 1.58, y: 2.55, shadow: true });
  scene.add("n3", { shape: shapes.block({ label: "0 vs 100 RPS", w: 136, h: 38 }), x: -1.58, y: 5.1, shadow: true });
  scene.add("n4", { shape: shapes.block({ label: "2 workers", w: 106, h: 38 }), x: 1.58, y: 5.1, shadow: true });
  scene.link("edge01", { from: "n0", to: "n1", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge02", { from: "n0", to: "n2", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge13", { from: "n1", to: "n3", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge24", { from: "n2", to: "n4", anchor: "center", arrow: true, bend: 0 });
}

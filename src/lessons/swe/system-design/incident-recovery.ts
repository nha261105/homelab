import type { Lesson } from "../../../lib/types";

export const lesson: Lesson = {
  track: "swe", topic: "system-design", slug: "incident-recovery",
  title: { vi: "Incident Response và phục hồi", en: "Incident response and recovery" },
  added: "2026-11-29",
  summary: { vi: "Worker dừng 30 giây trong mô hình, còn 2 job/giây vẫn đến Queue.", en: "The worker is down for 30 seconds in the model while two jobs per second still arrive." },
  level: "hard", minutes: 8, time: "System Design", memory: "Incident Timeline",
  goal: { vi: "Đối chiếu <code>20 s drain</code>.", en: "Verify <code>20 s drain</code>." },
  codeLang: "TypeScript",
  code: [
    "const arrival=2, worker=5, outage=30;",
    "let backlog=arrival*outage;",
    "console.log(\"queued\",backlog);",
    "let second=0;",
    "while(backlog&gt;0){",
    "  backlog=Math.max(0,backlog+arrival-worker);",
    "  second++;",
    "}",
    "const delivered=[\"job-1\",\"job-1\",\"job-2\"];",
    "console.log(\"drained in\",second,\"s; unique effects\",new Set(delivered).size);",
  ],
  watch: [{ key: "state", label: { vi: "Đang xét", en: "In focus" } }],
  practice: [
    { src: "Google SRE", name: "Non-Abstract Large System Design", lv: "★☆☆", url: "https://sre.google/workbook/non-abstract-design/" },
  ],
  sceneOptions: { unit: 62 },
  legend: [
    { cls: "acc", label: { vi: "đang chạy", en: "running" } },
    { cls: "wa", label: { vi: "ngừng chạy", en: "down" } },
    { cls: "tle", label: { vi: "tồn đọng / ID lặp", en: "backlog / repeated ID" } },
    { cls: "ac", label: { vi: "đã phục hồi", en: "recovered" } },
    { cls: "dim", label: { vi: "không có lượt ghi", en: "no writes" } },
  ],
  entrance: ["producer", "queue", "worker", "db"],
  steps: [
    {
      title: { vi: "Ghi mốc bắt đầu sự cố", en: "Mark the outage start" }, kind: "problem",
      body: { vi: "Worker dừng 30 giây trong mô hình, còn 2 job/giây vẫn đến Queue.", en: "The worker is down for 30 seconds in the model while two jobs per second still arrive." },
      lines: [1], watch: { state: "Worker stopped" }, verdict: "run", fit: "all",
      scene: {
        producer: { cls: "is-active" },
        queue: { text: "+2 jobs/s", sub: "oldest: 0 s", cls: "is-warn", delay: 280 },
        worker: { text: "DOWN", cls: "is-bad", fx: "shake" },
        db: { text: "no writes", cls: "is-out" },
        outage: { text: "t = 0 · outage 30 s" },
        arrivals: { p: 1, from: { p: 0 }, dur: 280 },
        arrivalPacket: { follow: "arrivals", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, dur: 300 },
      },
    },
    {
      title: { vi: "Đo lượng công việc tồn", en: "Measure the work backlog" }, kind: "concept",
      body: { vi: "Sau 30 giây, backlog đạt 60 nếu ban đầu rỗng. Theo dõi cả tuổi job lâu nhất khi đo thật.", en: "After 30 seconds the backlog reaches 60 from an empty queue. In a live test also track oldest-job age." },
      lines: [4], watch: { state: "Backlog 60" }, verdict: "run", fit: "all",
      scene: {
        producer: { cls: "is-active" },
        queue: { text: "60 jobs", sub: "oldest: 30 s", cls: "is-warn", delay: 320, fx: { type: "squash", amp: 0.18 } },
        worker: { text: "DOWN", cls: "is-bad" },
        db: { text: "no writes", cls: "is-out" },
        outage: { text: "2/s × 30 s = 60" },
        arrivals: { p: 1 },
        arrivalPacket: { follow: "arrivals", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, dur: 300 },
      },
    },
    {
      title: { vi: "Tính tốc độ xử lý tồn", en: "Compute the drain rate" }, kind: "step",
      body: { vi: "Worker khôi phục xử lý 5 job/giây trong khi 2 job/giây tiếp tục vào. Backlog giảm 3/giây.", en: "The recovered worker processes five jobs per second while two keep arriving. Backlog falls by three per second." },
      lines: [6], watch: { state: "Worker 5/s" }, verdict: "run", fit: "all",
      scene: {
        producer: { cls: "is-active" },
        queue: { text: "57 jobs", sub: "after 1 s", cls: "is-active", delay: 320 },
        worker: { text: "5 jobs/s", cls: "is-active", fx: { type: "hop", amp: 0.2 } },
        db: { text: "writing", cls: "is-active", delay: 640 },
        outage: { text: "5/s − 2/s = 3/s net" },
        arrivals: { p: 1 },
        processing: { p: 1, from: { p: 0 }, dur: 280 },
        dedupe: { p: 1, from: { p: 0 }, delay: 420, dur: 280 },
        arrivalPacket: { follow: "arrivals", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, dur: 300 },
        drainPacket: { follow: "processing", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, delay: 120, dur: 300 },
      },
    },
    {
      title: { vi: "Xác nhận hết tồn và ghi trùng", en: "Verify drain time and deduplication" }, kind: "answer",
      body: { vi: "Mô hình hết tồn trong 20 giây. Danh sách giao thử có một ID lặp nhưng chỉ hai kết quả duy nhất.", en: "The model drains in 20 seconds. The sample deliveries include a repeated ID but only two unique effects." },
      lines: [8], watch: { state: "20 s drain" }, verdict: "ac", fit: "all",
      scene: {
        producer: { cls: "is-active" },
        queue: { text: "0 jobs", sub: "drained in 20 s", cls: "is-good", delay: 280 },
        worker: { text: "5 jobs/s", cls: "is-good" },
        db: { text: "2 unique", cls: "is-good", delay: 640, fx: { type: "hop", amp: 0.2 } },
        log: { o: 1, cls: "is-warn" },
        outage: { text: "60 ÷ (5 − 2) = 20 s" },
        arrivals: { p: 1 },
        processing: { p: 1 },
        dedupe: { p: 1 },
        dupPacket: { follow: "dedupe", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, delay: 320, dur: 300, cls: "is-warn" },
      },
    },
    {
      title: { vi: "Viết điều kiện đóng sự cố", en: "Define recovery criteria" }, kind: "recap",
      body: { vi: "Dừng Worker local và đo thời gian. Chỉ đóng sự cố khi queue về mức bình thường và đối chiếu được job đã xử lý.", en: "Stop a local worker and measure recovery. Close the incident once the queue returns to normal and processed jobs reconcile." },
      lines: [10], watch: { state: "Recovery check" }, verdict: "ac", fit: "all",
      scene: {
        producer: { cls: "is-active" },
        queue: { text: "normal", sub: "backlog cleared", cls: "is-good" },
        worker: { text: "recovered", cls: "is-good" },
        db: { text: "IDs match", cls: "is-good", delay: 640 },
        log: { o: 1, cls: "is-active" },
        outage: { text: "close: queue + IDs" },
        arrivals: { p: 1 },
        processing: { p: 1 },
        dedupe: { p: 1 },
        reconcile: { p: 1, from: { p: 0 }, delay: 280, dur: 360, cls: "v-eq" },
        arrivalPacket: { follow: "arrivals", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, dur: 300 },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("producer", { shape: shapes.entity({ icon: "server", title: "PRODUCER", label: "2 jobs/s", w: 154 }), x: -4.7, y: 0, shadow: true });
  scene.add("queue", { shape: shapes.queue({ title: "QUEUE", label: "+2 jobs/s", sub: "oldest: 0 s", slots: 4 }), x: 0, y: 0, shadow: true });
  scene.add("worker", { shape: shapes.entity({ icon: "cpu", title: "WORKER", label: "DOWN", w: 156 }), x: 4.7, y: 0, shadow: true });
  scene.add("log", { shape: shapes.doc({ title: "DELIVERY LOG", label: "job-1 · job-1 · job-2", w: 190 }), x: 0, y: 7.2, o: 0, shadow: true });
  scene.add("db", { shape: shapes.db({ title: "EFFECTS", label: "no writes" }), x: 4.7, y: 7.2, shadow: true });
  scene.add("outage", { shape: shapes.pill({ text: "t = 0 · outage 30 s" }), x: 0, y: -2.9 });
  scene.add("arrivalPacket", { shape: shapes.packet({ text: "job" }), x: -4.7, y: 0, o: 0, at: 0.5 });
  scene.add("drainPacket", { shape: shapes.packet({ text: "job" }), x: 0, y: 0, o: 0, at: 0.5 });
  scene.add("dupPacket", { shape: shapes.packet({ text: "job-1" }), x: 4.7, y: 0, o: 0, at: 0.5 });
  scene.link("arrivals", { from: "producer", to: "queue", anchor: "center", arrow: true, bend: 0.12 });
  scene.link("processing", { from: "queue", to: "worker", anchor: "center", arrow: true, bend: -0.12 });
  scene.link("dedupe", { from: "worker", to: "db", anchor: "center", arrow: true, bend: 0.1 });
  scene.link("reconcile", { from: "log", to: "db", anchor: "center", arrow: true, bend: 0.1 });
}

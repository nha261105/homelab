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
  steps: [
    {
      title: { vi: "Ghi mốc bắt đầu sự cố", en: "Mark the outage start" }, kind: "problem",
      body: { vi: "Worker dừng 30 giây trong mô hình, còn 2 job/giây vẫn đến Queue.", en: "The worker is down for 30 seconds in the model while two jobs per second still arrive." },
      lines: [1], watch: { state: "Worker stopped" }, verdict: "run", fit: "all",
      scene: {
        n0: { cls: "is-active" },
        n1: { o: 0.58 },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
      },
    },
    {
      title: { vi: "Đo lượng công việc tồn", en: "Measure the work backlog" }, kind: "concept",
      body: { vi: "Sau 30 giây, backlog đạt 60 nếu ban đầu rỗng. Theo dõi cả tuổi job lâu nhất khi đo thật.", en: "After 30 seconds the backlog reaches 60 from an empty queue. In a live test also track oldest-job age." },
      lines: [4], watch: { state: "Backlog 60" }, verdict: "run", fit: "all",
      scene: {
        n1: { cls: "is-active" },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Tính tốc độ xử lý tồn", en: "Compute the drain rate" }, kind: "step",
      body: { vi: "Worker khôi phục xử lý 5 job/giây trong khi 2 job/giây tiếp tục vào. Backlog giảm 3/giây.", en: "The recovered worker processes five jobs per second while two keep arriving. Backlog falls by three per second." },
      lines: [6], watch: { state: "Worker 5/s" }, verdict: "run", fit: "all",
      scene: {
        n2: { cls: "is-active" },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge12: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Xác nhận hết tồn và ghi trùng", en: "Verify drain time and deduplication" }, kind: "answer",
      body: { vi: "Mô hình hết tồn trong 20 giây. Danh sách giao thử có một ID lặp nhưng chỉ hai kết quả duy nhất.", en: "The model drains in 20 seconds. The sample deliveries include a repeated ID but only two unique effects." },
      lines: [8], watch: { state: "20 s drain" }, verdict: "ac", fit: "all",
      scene: {
        n3: { cls: "is-good" },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge12: { p: 1 },
        edge23: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Viết điều kiện đóng sự cố", en: "Define recovery criteria" }, kind: "recap",
      body: { vi: "Dừng Worker local và đo thời gian. Chỉ đóng sự cố khi queue về mức bình thường và đối chiếu được job đã xử lý.", en: "Stop a local worker and measure recovery. Close the incident once the queue returns to normal and processed jobs reconcile." },
      lines: [10], watch: { state: "Recovery check" }, verdict: "ac", fit: "all",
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
  scene.add("n0", { shape: shapes.block({ label: "Worker stopped", w: 156, h: 38 }), x: -1.58, y: 0, shadow: true });
  scene.add("n1", { shape: shapes.block({ label: "Backlog 60", w: 116, h: 38 }), x: 1.58, y: 0, shadow: true });
  scene.add("n2", { shape: shapes.block({ label: "Worker 5/s", w: 116, h: 38 }), x: 1.58, y: 2.55, shadow: true });
  scene.add("n3", { shape: shapes.block({ label: "20 s drain", w: 116, h: 38 }), x: -1.58, y: 2.55, shadow: true });
  scene.add("n4", { shape: shapes.block({ label: "Recovery check", w: 156, h: 38 }), x: 0, y: 5.05, shadow: true });
  scene.link("edge01", { from: "n0", to: "n1", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge12", { from: "n1", to: "n2", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge23", { from: "n2", to: "n3", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge34", { from: "n3", to: "n4", anchor: "center", arrow: true, bend: 0 });
}

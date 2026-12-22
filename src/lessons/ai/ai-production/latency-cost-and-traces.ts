import type { Lesson } from "../../../lib/types";

// a packet travels along a link and stays in the middle of it
const send = (follow: string, cls = "is-active", delay = 280) => ({ follow, at: 0.55, from: { at: 0.15, o: 0 }, o: 1, cls, delay, dur: 420 });
const draw = (cls = "", delay = 0) => ({ p: 1, from: { p: 0 }, cls, delay, dur: 380 });

// one bar per trace, 1.2 px per ms; the label is "ms · input/output tokens"
const TRACES = ["R1 100 ms · 1000/100", "R2 120 ms · 1100/100", "R3 250 ms · 1200/200", "R4 180 ms · 1000/150", "R5 150 ms · 1000/100"];
const MS = [100, 120, 250, 180, 150];
const ROW = 1.4;
// `rows[i]` = the row trace i sits on; `cls[i]` = its state
const list = (rows: number[], cls: string[] = []) =>
  Object.fromEntries(MS.map((ms, i) => [`r${i}`, { o: 1, w: ms * 1.2, y: rows[i] * ROW, cls: cls[i] ?? "", dur: 600 }]));
const ARRIVAL = [0, 1, 2, 3, 4];
const SORTED = [0, 1, 4, 3, 2];

export const lesson: Lesson = {
  track: "ai", topic: "ai-production", slug: "latency-cost-and-traces",
  title: { vi: "Latency, Token Cost và Trace", en: "Latency, token cost, and traces" },
  added: "2026-11-29",
  summary: { vi: "Năm trace mẫu lưu milliseconds và Input/Output Token. Các phase chạy tuần tự trong fixture.", en: "Five example traces record milliseconds and input/output tokens. Their phases are sequential in this fixture." },
  level: "hard", minutes: 8, time: "Python", memory: "Trace Measurements",
  goal: { vi: "Theo dõi Cost 0.0079.", en: "Follow Cost 0.0079." },
  codeLang: "Python",
  code: [
    "from math import ceil",
    "traces=[",
    "    (15,85,100,1000,100),(20,100,120,1100,100),(45,205,250,1200,200),",
    "    (30,150,180,1000,150),(25,125,150,1000,100),",
    "]",
    "def p95(values):",
    "    ordered=sorted(values)",
    "    return ordered[ceil(.95*len(ordered))-1]",
    "print(\"p95 ms:\",p95([row[2] for row in traces]))",
    "slowest=max(traces,key=lambda row:row[2])",
    "print(\"slow request ms:\",slowest[:3])",
    "in_tokens=sum(row[3] for row in traces)",
    "out_tokens=sum(row[4] for row in traces)",
    "print(\"cost:\",round((in_tokens+4*out_tokens)/1_000_000,5))",
  ],
  watch: [{ key: "focus", label: { vi: "Tín hiệu", en: "Signal" } }],
  practice: [
    { src: "Google", name: "Rules of Machine Learning", lv: "★☆☆", url: "https://developers.google.com/machine-learning/guides/rules-of-ml" },
  ],
  sceneOptions: { unit: 62 },
  legend: [
    { cls: "acc", label: { vi: "đang xét", en: "in focus" } },
    { cls: "wa", label: { vi: "phần chậm", en: "the slow part" } },
    { cls: "ac", label: { vi: "chi phí Token", en: "token cost" } },
  ],
  steps: [
    {
      title: { vi: "Thu cùng một bộ tín hiệu", en: "Capture consistent signals" }, kind: "problem",
      body: { vi: "Năm trace mẫu lưu milliseconds và Input/Output Token. Các phase chạy tuần tự trong fixture.", en: "Five example traces record milliseconds and input/output tokens. Their phases are sequential in this fixture." },
      lines: [2, 3, 4, 5], watch: { focus: "5 traces" }, verdict: "run", fit: "all",
      scene: {
        ...list(ARRIVAL, ["is-active", "is-active", "is-active", "is-active", "is-active"]),
      },
    },
    {
      title: { vi: "Tính Percentile của tổng", en: "Compute the total latency percentile" }, kind: "concept",
      body: { vi: "Dùng nearest-rank trên tổng 100, 120, 250, 180, 150. Với năm mẫu, p95 là 250 ms.", en: "Use nearest rank over totals of 100, 120, 250, 180, and 150. With five samples, p95 is 250 ms." },
      lines: [6, 7, 8, 9], watch: { focus: "p95 250 ms" }, verdict: "run", fit: "all",
      scene: {
        ...list(SORTED, ["", "", "is-warn"]),
        p95: { o: 1, from: { o: 0, s: 0.7 }, delay: 640, ease: "back", cls: "is-warn" },
      },
    },
    {
      title: { vi: "Đọc span của lượt chậm", en: "Inspect spans in the slow call" }, kind: "step",
      body: { vi: "Lượt 250 ms gồm 45 ms Retrieval và 205 ms Generation. Quan sát span cùng request để tìm chỗ chậm.", en: "The 250 ms call contains 45 ms retrieval and 205 ms generation. Use spans from the same request to locate the delay." },
      lines: [10, 11], watch: { focus: "45 + 205 ms" }, verdict: "run", fit: "all",
      scene: {
        ...list(SORTED, ["", "", "is-active"]),
        ret: { o: 1, w: 54, from: { w: 0 }, cls: "is-active", delay: 280 },
        gen: { o: 1, w: 246, from: { w: 0 }, cls: "is-warn", delay: 640 },
        retName: { o: 1 },
      },
    },
    {
      title: { vi: "Tính giá theo loại Token", en: "Apply separate token rates" }, kind: "answer",
      body: { vi: "Có 5.300 Input Token và 650 Output Token. Với giá giả 1 và 4 trên một triệu Token, tổng là 0,0079.", en: "There are 5,300 input and 650 output tokens. At fixture rates of 1 and 4 per million, total cost is 0.0079." },
      lines: [12, 13, 14], watch: { focus: "Cost 0.0079" }, verdict: "ac", fit: "all",
      scene: {
        tin: { o: 1, cls: "is-active" }, tout: { o: 1, cls: "is-active" },
        cost: { o: 1, cls: "is-good", delay: 900, fx: { type: "hop", amp: 0.25 } },
        i2c: draw(), o2c: draw(), inCost: send("i2c"), outCost: send("o2c", "is-active", 440),
      },
    },
    {
      title: { vi: "So trên tập đủ lớn hơn", en: "Compare on a larger run" }, kind: "recap",
      body: { vi: "Chạy ví dụ, rồi mô phỏng thêm vài trace song song. Đo latency end-to-end trực tiếp và tách phần chi phí ra khỏi thời gian.", en: "Run the example and add some overlapping spans. Measure end-to-end latency directly and keep token cost separate." },
      lines: [8, 9, 14], watch: { focus: "Budget" }, verdict: "ac", fit: "all",
      scene: {
        e2e: { o: 1, w: 300, cls: "is-active" },
        spanA: { o: 1, w: 180, from: { w: 0 }, delay: 280 }, spanB: { o: 1, w: 180, from: { w: 0 }, delay: 500 },
        sum: { o: 1, from: { o: 0 }, delay: 900 },
        cost: { o: 1, x: 5.2, y: 2.8, cls: "is-good", from: { x: 5.2, y: 2.8, o: 0 }, delay: 640 },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  MS.forEach((ms, i) =>
    scene.add(`r${i}`, { shape: shapes.bar({ maxW: 300, label: TRACES[i] }), x: 0, y: i * ROW, w: ms * 1.2, o: 0 }));
  scene.add("p95", { shape: shapes.pill({ text: "p95 = 250 ms" }), x: 4, y: 4 * ROW, o: 0 });
  // spans of R3 on the same scale: 45 ms (54 px), then 205 ms (246 px)
  scene.add("ret", { shape: shapes.bar({ maxW: 54, label: "45" }), x: -123 / 62, y: 7.4, w: 0, o: 0 });
  scene.add("gen", { shape: shapes.bar({ maxW: 246, label: "generation 205 ms" }), x: 27 / 62, y: 9, w: 0, o: 0 });
  scene.add("retName", { shape: shapes.pill({ text: "retrieval" }), x: -4, y: 7.4, o: 0 });
  scene.add("tin", { shape: shapes.doc({ title: "INPUT × 1", label: "5300 tok" }), x: -3.2, y: 0, o: 0, shadow: true });
  scene.add("tout", { shape: shapes.doc({ title: "OUTPUT × 4", label: "650 tok" }), x: 3.2, y: 0, o: 0, shadow: true });
  scene.add("cost", { shape: shapes.entity({ icon: "coin", title: "TOKEN COST", label: "0.0079" }), x: 0, y: 6.2, o: 0, shadow: true });
  scene.add("e2e", { shape: shapes.bar({ maxW: 300, label: "end-to-end (measured)" }), x: 0, y: 0, w: 300, o: 0 });
  // two spans that overlap in time
  scene.add("spanA", { shape: shapes.bar({ maxW: 180, label: "span A" }), x: -60 / 62, y: 1.8, w: 0, o: 0 });
  scene.add("spanB", { shape: shapes.bar({ maxW: 180, label: "span B" }), x: 40 / 62, y: 3.4, w: 0, o: 0 });
  scene.add("sum", { shape: shapes.pill({ text: "e2e ≠ A + B" }), x: 0, y: 5.4, o: 0 });
  for (const [id, text] of [["inCost", "0.0053"], ["outCost", "0.0026"]])
    scene.add(id, { shape: shapes.packet({ text }), o: 0, at: 0.5 });
  scene.link("i2c", { from: "tin", to: "cost", anchor: "center", arrow: true, bend: 0 });
  scene.link("o2c", { from: "tout", to: "cost", anchor: "center", arrow: true, bend: 0 });
}

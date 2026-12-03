import type { Lesson } from "../../../lib/types";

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
  steps: [
    {
      title: { vi: "Thu cùng một bộ tín hiệu", en: "Capture consistent signals" }, kind: "problem",
      body: { vi: "Năm trace mẫu lưu milliseconds và Input/Output Token. Các phase chạy tuần tự trong fixture.", en: "Five example traces record milliseconds and input/output tokens. Their phases are sequential in this fixture." },
      lines: [2, 3, 4, 5], watch: { focus: "5 traces" }, verdict: "run", fit: "all",
      scene: {
        n0: { text: "100", cls: "is-active" },
        n1: { text: "120", cls: "is-active" },
        n2: { text: "250", cls: "is-active" },
        n3: { text: "180", cls: "is-active" },
        n4: { text: "150", cls: "is-active" },
        n5: { text: "—", cls: "is-active" },
      },
    },
    {
      title: { vi: "Tính Percentile của tổng", en: "Compute the total latency percentile" }, kind: "concept",
      body: { vi: "Dùng nearest-rank trên tổng 100, 120, 250, 180, 150. Với năm mẫu, p95 là 250 ms.", en: "Use nearest rank over totals of 100, 120, 250, 180, and 150. With five samples, p95 is 250 ms." },
      lines: [6, 7, 8, 9], watch: { focus: "p95 250 ms" }, verdict: "run", fit: "all",
      scene: {
        n0: { text: "100", cls: "" },
        n1: { text: "120", cls: "is-active" },
        n2: { text: "250", cls: "" },
        n3: { text: "180", cls: "" },
        n4: { text: "150", cls: "" },
        n5: { text: "250", cls: "is-active" },
      },
    },
    {
      title: { vi: "Đọc span của lượt chậm", en: "Inspect spans in the slow call" }, kind: "step",
      body: { vi: "Lượt 250 ms gồm 45 ms Retrieval và 205 ms Generation. Quan sát span cùng request để tìm chỗ chậm.", en: "The 250 ms call contains 45 ms retrieval and 205 ms generation. Use spans from the same request to locate the delay." },
      lines: [10, 11], watch: { focus: "45 + 205 ms" }, verdict: "run", fit: "all",
      scene: {
        n0: { text: "100", cls: "" },
        n1: { text: "120", cls: "" },
        n2: { text: "250", cls: "is-active" },
        n3: { text: "180", cls: "" },
        n4: { text: "150", cls: "" },
        n5: { text: "250", cls: "" },
      },
    },
    {
      title: { vi: "Tính giá theo loại Token", en: "Apply separate token rates" }, kind: "answer",
      body: { vi: "Có 5.300 Input Token và 650 Output Token. Với giá giả 1 và 4 trên một triệu Token, tổng là 0,0079.", en: "There are 5,300 input and 650 output tokens. At fixture rates of 1 and 4 per million, total cost is 0.0079." },
      lines: [12, 13, 14], watch: { focus: "Cost 0.0079" }, verdict: "ac", fit: "all",
      scene: {
        n0: { text: "100", cls: "" },
        n1: { text: "120", cls: "" },
        n2: { text: "250", cls: "" },
        n3: { text: "180", cls: "is-active" },
        n4: { text: "150", cls: "" },
        n5: { text: "250", cls: "" },
      },
    },
    {
      title: { vi: "So trên tập đủ lớn hơn", en: "Compare on a larger run" }, kind: "recap",
      body: { vi: "Chạy ví dụ, rồi mô phỏng thêm vài trace song song. Đo latency end-to-end trực tiếp và tách phần chi phí ra khỏi thời gian.", en: "Run the example and add some overlapping spans. Measure end-to-end latency directly and keep token cost separate." },
      lines: [8, 9, 14], watch: { focus: "Budget" }, verdict: "ac", fit: "all",
      scene: {
        n0: { text: "100", cls: "" },
        n1: { text: "120", cls: "" },
        n2: { text: "250", cls: "" },
        n3: { text: "180", cls: "" },
        n4: { text: "150", cls: "is-active" },
        n5: { text: "250", cls: "" },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("n0", { shape: shapes.block({ label: "100", sub: "R1 ms", w: 92, h: 40 }), x: -1.63, y: 0.0, shadow: true });
  scene.add("n1", { shape: shapes.block({ label: "120", sub: "R2 ms", w: 92, h: 40 }), x: 0.0, y: 0.0, shadow: true });
  scene.add("n2", { shape: shapes.block({ label: "250", sub: "R3 ms", w: 92, h: 40 }), x: 1.63, y: 0.0, shadow: true });
  scene.add("n3", { shape: shapes.block({ label: "180", sub: "R4 ms", w: 92, h: 40 }), x: -1.63, y: 3.13, shadow: true });
  scene.add("n4", { shape: shapes.block({ label: "150", sub: "R5 ms", w: 92, h: 40 }), x: 0.0, y: 3.13, shadow: true });
  scene.add("n5", { shape: shapes.block({ label: "—", sub: "p95 ms", w: 92, h: 40 }), x: 1.63, y: 3.13, shadow: true });
}

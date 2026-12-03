import type { Lesson } from "../../../lib/types";

export const lesson: Lesson = {
  track: "ai", topic: "ai-production", slug: "versioning-and-release-gates",
  title: { vi: "Model Version và Release Gate", en: "Model versions and release gates" },
  added: "2026-11-29",
  summary: { vi: "Bản đang chạy dùng Model m1, Prompt p1 và Index i1. Eval Dataset e1 cho kết quả Grounding 0,93.", en: "Production uses model m1, prompt p1, and index i1. Evaluation set e1 gives grounding of 0.93." },
  level: "hard", minutes: 8, time: "Python", memory: "Release Manifest",
  goal: { vi: "Theo dõi Keep p1 / i1.", en: "Follow Keep p1 / i1." },
  codeLang: "Python",
  code: [
    "current={\"model\":\"m1\",\"prompt\":\"p1\",\"index\":\"i1\",\"eval\":\"e1\",\"grounding\":.93,\"p95\":170}",
    "candidate={\"model\":\"m1\",\"prompt\":\"p2\",\"index\":\"i2\",\"eval\":\"e1\",\"grounding\":.88,\"p95\":150}",
    "def gate(c, baseline):",
    "    return (c[\"eval\"]==baseline[\"eval\"] and c[\"grounding\"]&gt;=.90",
    "            and c[\"p95\"]&lt;=200)",
    "approved=gate(candidate,current)",
    "live=candidate if approved else current",
    "print(\"approved\",approved,\"live\",live[\"prompt\"],live[\"index\"])",
    "assert live is current",
  ],
  watch: [{ key: "focus", label: { vi: "Tín hiệu", en: "Signal" } }],
  practice: [
    { src: "Google", name: "Rules of Machine Learning", lv: "★☆☆", url: "https://developers.google.com/machine-learning/guides/rules-of-ml" },
  ],
  sceneOptions: { unit: 62 },
  steps: [
    {
      title: { vi: "Ghi đủ cấu hình đang chạy", en: "Record the serving configuration" }, kind: "problem",
      body: { vi: "Bản đang chạy dùng Model m1, Prompt p1 và Index i1. Eval Dataset e1 cho kết quả Grounding 0,93.", en: "Production uses model m1, prompt p1, and index i1. Evaluation set e1 gives grounding of 0.93." },
      lines: [1], watch: { focus: "m1 / p1 / i1" }, verdict: "run", fit: "all",
      scene: {
        n0: { cls: "is-active" },
        n1: { o: 0.58 },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
      },
    },
    {
      title: { vi: "So bản ứng viên trên cùng Eval", en: "Compare on the same eval set" }, kind: "concept",
      body: { vi: "Model vẫn m1 nhưng Prompt và Index thay đổi. Dùng e1 cho cả hai.", en: "The model stays at m1 but prompt and index change. Use e1 for both." },
      lines: [3], watch: { focus: "m1 / p2 / i2" }, verdict: "run", fit: "all",
      scene: {
        n1: { cls: "is-active" },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        e01: { p: 1, from: { p: 0 }, dur: 500 },
      },
    },
    {
      title: { vi: "Đọc Gate đã chốt", en: "Evaluate against the gate" }, kind: "step",
      body: { vi: "Bản mới nhanh hơn với p95 150 ms nhưng Grounding 0,88 thấp hơn ngưỡng 0,90.", en: "The candidate is faster at 150 ms p95, but grounding of 0.88 falls below the 0.90 requirement." },
      lines: [5], watch: { focus: "0.88 grounding" }, verdict: "run", fit: "all",
      scene: {
        n2: { cls: "is-active" },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        e01: { p: 1 },
        e02: { p: 1, from: { p: 0 }, dur: 500 },
      },
    },
    {
      title: { vi: "Giữ phiên bản đạt chuẩn", en: "Keep the passing release" }, kind: "answer",
      body: { vi: "Gate từ chối bản mới. App giữ nguyên cặp Prompt và Index đã triển khai.", en: "The gate rejects the candidate. The app keeps the current prompt and index pair." },
      lines: [7], watch: { focus: "Keep p1 / i1" }, verdict: "ac", fit: "all",
      scene: {
        n3: { cls: "is-good" },
        n4: { o: 0.58 },
        e01: { p: 1 },
        e02: { p: 1 },
        e13: { p: 1, from: { p: 0 }, dur: 500 },
      },
    },
    {
      title: { vi: "Giữ cấu hình để quay lui", en: "Retain a rollback target" }, kind: "recap",
      body: { vi: "Sửa Grounding lên 0,91 rồi chạy lại. Ghi manifest hoàn chỉnh để có thể quay lui đúng Prompt, Index và Model cùng lúc.", en: "Raise grounding to 0.91 and rerun. Keep a complete release manifest so the prompt, index, and model can roll back together." },
      lines: [9], watch: { focus: "Rollback ID" }, verdict: "ac", fit: "all",
      scene: {
        n4: { cls: "is-good" },
        e01: { p: 1 },
        e02: { p: 1 },
        e13: { p: 1 },
        e24: { p: 1, from: { p: 0 }, dur: 500 },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("n0", { shape: shapes.block({ label: "m1 / p1 / i1", w: 122, h: 40 }), x: 0, y: 0, shadow: true });
  scene.add("n1", { shape: shapes.block({ label: "m1 / p2 / i2", w: 122, h: 40 }), x: -1.65, y: 2.5, shadow: true });
  scene.add("n2", { shape: shapes.block({ label: "0.88 grounding", w: 140, h: 40 }), x: 1.65, y: 2.5, shadow: true });
  scene.add("n3", { shape: shapes.block({ label: "Keep p1 / i1", w: 122, h: 40 }), x: -1.65, y: 5, shadow: true });
  scene.add("n4", { shape: shapes.block({ label: "Rollback ID", w: 113, h: 40 }), x: 1.65, y: 5, shadow: true });
  scene.link("e01", { from: "n0", to: "n1", anchor: "center", arrow: true, bend: 0 });
  scene.link("e02", { from: "n0", to: "n2", anchor: "center", arrow: true, bend: 0 });
  scene.link("e13", { from: "n1", to: "n3", anchor: "center", arrow: true, bend: 0 });
  scene.link("e24", { from: "n2", to: "n4", anchor: "center", arrow: true, bend: 0 });
}

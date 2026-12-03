import type { Lesson } from "../../../lib/types";

export const lesson: Lesson = {
  track: "ai", topic: "ai-capstone", slug: "capstone-release-review",
  title: { vi: "Release Review cho tính năng AI", en: "Release review for an AI feature" },
  added: "2026-11-29",
  summary: { vi: "Trước khi release, kiểm tra chất lượng và hiệu năng trên cùng bộ Eval 20 ca. Baseline r1 là mốc rollback.", en: "Before release, check quality and performance on the same 20-case evaluation. Baseline r1 is the rollback target." },
  level: "hard", minutes: 8, time: "Python", memory: "Quality & Rollback Gate",
  goal: { vi: "Theo dõi Serve r1.", en: "Follow Serve r1." },
  codeLang: "Python",
  code: [
    "baseline={\"version\":\"r1\",\"pass\":19,\"total\":20,\"p95\":160}",
    "candidate={\"version\":\"r2\",\"pass\":19,\"total\":20,\"p95\":240}",
    "def release(report):",
    "    quality=report[\"pass\"]/report[\"total\"]",
    "    failures=[]",
    "    if quality&lt;.95: failures.append(\"quality\")",
    "    if report[\"p95\"]&gt;200: failures.append(\"latency\")",
    "    return failures",
    "failed=release(candidate)",
    "print(\"gate:\",failed)",
    "print(\"serve:\",baseline[\"version\"] if failed else candidate[\"version\"])",
    "assert failed==[\"latency\"]",
  ],
  watch: [{ key: "focus", label: { vi: "Đang xét", en: "In focus" } }],
  practice: [
    { src: "Google", name: "Rules of Machine Learning", lv: "★☆☆", url: "https://developers.google.com/machine-learning/guides/rules-of-ml" },
  ],
  sceneOptions: { unit: 62 },
  steps: [
    {
      title: { vi: "Chọn một đồ án để review", en: "Select a project for review" }, kind: "problem",
      body: { vi: "Trước khi release, kiểm tra chất lượng và hiệu năng trên cùng bộ Eval 20 ca. Baseline r1 là mốc rollback.", en: "Before release, check quality and performance on the same 20-case evaluation. Baseline r1 is the rollback target." },
      lines: [1], watch: { focus: "Release r2" }, verdict: "run", fit: "all",
      scene: {
        n0: { cls: "is-active" },
        n1: { o: 0.58 },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
      },
    },
    {
      title: { vi: "Đối chiếu trường hợp đạt", en: "Verify the quality gate" }, kind: "concept",
      body: { vi: "Cả hai pass 19/20, đúng mức 0,95. Khi chất lượng ngang nhau, budget khác vẫn có thể chặn.", en: "Both pass 19 of 20, exactly 0.95. Even with equal quality, another budget may block release." },
      lines: [4], watch: { focus: "Quality 95%" }, verdict: "run", fit: "all",
      scene: {
        n1: { cls: "is-active" },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        e01: { p: 1, from: { p: 0 }, dur: 500 },
      },
    },
    {
      title: { vi: "Đo ngân sách độ trễ", en: "Check the latency budget" }, kind: "step",
      body: { vi: "Candidate có p95 240 ms, vượt trần 200. Eval report giữ nguyên cả chất lượng lẫn latency.", en: "Candidate p95 is 240 ms, above the 200 ms cap. The evaluation report records both quality and latency." },
      lines: [7], watch: { focus: "p95 240 ms" }, verdict: "run", fit: "all",
      scene: {
        n2: { cls: "is-active" },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        e01: { p: 1 },
        e02: { p: 1, from: { p: 0 }, dur: 500 },
      },
    },
    {
      title: { vi: "Quay về bản đạt Gate", en: "Keep serving the passing version" }, kind: "answer",
      body: { vi: "Code trả lý do latency và chọn r1. Với bản đã rollout, có thể quay lại manifest r1 khi vượt tiêu chí đã chốt.", en: "The script reports latency and chooses r1. For an active rollout, restore the r1 manifest when an agreed boundary is breached." },
      lines: [9], watch: { focus: "Serve r1" }, verdict: "ac", fit: "all",
      scene: {
        n3: { cls: "is-good" },
        n4: { o: 0.58 },
        e01: { p: 1 },
        e02: { p: 1 },
        e13: { p: 1, from: { p: 0 }, dur: 500 },
      },
    },
    {
      title: { vi: "Ghi bằng chứng trước khi mở tải", en: "Record evidence before ramping up" }, kind: "recap",
      body: { vi: "Thử giảm latency rồi tạo Release Note gồm Quality, giới hạn, Fallback và điều kiện rollback.", en: "Try a lower latency and write a release note with quality, limitations, fallback, and rollback triggers." },
      lines: [12], watch: { focus: "Rollout note" }, verdict: "ac", fit: "all",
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
  scene.add("n0", { shape: shapes.block({ label: "Release r2", w: 104, h: 40 }), x: 0, y: 0, shadow: true });
  scene.add("n1", { shape: shapes.block({ label: "Quality 95%", w: 113, h: 40 }), x: -1.65, y: 2.5, shadow: true });
  scene.add("n2", { shape: shapes.block({ label: "p95 240 ms", w: 104, h: 40 }), x: 1.65, y: 2.5, shadow: true });
  scene.add("n3", { shape: shapes.block({ label: "Serve r1", w: 86, h: 40 }), x: -1.65, y: 5, shadow: true });
  scene.add("n4", { shape: shapes.block({ label: "Rollout note", w: 122, h: 40 }), x: 1.65, y: 5, shadow: true });
  scene.link("e01", { from: "n0", to: "n1", anchor: "center", arrow: true, bend: 0 });
  scene.link("e02", { from: "n0", to: "n2", anchor: "center", arrow: true, bend: 0 });
  scene.link("e13", { from: "n1", to: "n3", anchor: "center", arrow: true, bend: 0 });
  scene.link("e24", { from: "n2", to: "n4", anchor: "center", arrow: true, bend: 0 });
}

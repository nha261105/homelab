import type { Lesson } from "../../../lib/types";

// a packet travels along a link and stays in the middle of it
const send = (follow: string, text: string, cls = "is-active", delay = 280) => ({ follow, text, at: 0.55, from: { at: 0.15, o: 0 }, o: 1, cls, delay, dur: 420 });
const draw = (cls = "", delay = 0) => ({ p: 1, from: { p: 0 }, cls, delay, dur: 380 });
// p95 bars: 1 px per ms; w = 0 while latency is not being checked
const p95 = (text: string, w: number, cls = "", o = 1) => ({ text, w, cls, o });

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
  legend: [
    { cls: "acc", label: { vi: "đang xét", en: "in focus" } },
    { cls: "ac", label: { vi: "đạt / đang phục vụ", en: "passes / serving" } },
    { cls: "wa", label: { vi: "vượt ngân sách", en: "over budget" } },
    { cls: "tle", label: { vi: "lý do chặn", en: "block reason" } },
  ],
  entrance: ["eval", "gate", "app", "r1", "r2"],
  steps: [
    {
      title: { vi: "Chọn một đồ án để review", en: "Select a project for review" }, kind: "problem",
      body: { vi: "Trước khi release, kiểm tra chất lượng và hiệu năng trên cùng bộ Eval 20 ca. Baseline r1 là mốc rollback.", en: "Before release, check quality and performance on the same 20-case evaluation. Baseline r1 is the rollback target." },
      lines: [1], watch: { focus: "Release r2" }, verdict: "run", fit: "all",
      scene: {
        eval: { cls: "is-active" }, gate: { sub: "" }, app: { text: "r1" },
        r1: p95("r1 baseline", 0), r2: p95("r2 candidate", 0, "is-active"),
        e2g: draw(), pk: send("e2g", "r2"),
      },
    },
    {
      title: { vi: "Đối chiếu trường hợp đạt", en: "Verify the quality gate" }, kind: "concept",
      body: { vi: "Cả hai pass 19/20, đúng mức 0,95. Khi chất lượng ngang nhau, budget khác vẫn có thể chặn.", en: "Both pass 19 of 20, exactly 0.95. Even with equal quality, another budget may block release." },
      lines: [4], watch: { focus: "Quality 95%" }, verdict: "run", fit: "all",
      scene: {
        gate: { cls: "is-active", sub: "0.95 ≥ 0.95 ✓" }, app: { text: "r1" },
        r1: p95("r1 19/20", 0), r2: p95("r2 19/20", 0, "is-active"),
        e2g: draw("v-eq"), pk: send("e2g", "19/20"),
      },
    },
    {
      title: { vi: "Đo ngân sách độ trễ", en: "Check the latency budget" }, kind: "step",
      body: { vi: "Candidate có p95 240 ms, vượt trần 200. Eval report giữ nguyên cả chất lượng lẫn latency.", en: "Candidate p95 is 240 ms, above the 200 ms cap. The evaluation report records both quality and latency." },
      lines: [7], watch: { focus: "p95 240 ms" }, verdict: "run", fit: "all",
      scene: {
        gate: { cls: "is-bad", sub: "240 > 200 ✗", delay: 640, fx: "shake" }, app: { text: "r1" },
        r1: { ...p95("r1 160 ms", 160, "is-good"), from: { w: 0 } }, r2: { ...p95("r2 240 ms", 240, "is-bad"), from: { w: 0 }, delay: 200, dur: 600 },
        cap: { o: 1, from: { o: 0 }, delay: 640 },
        e2g: { p: 1 }, pk: send("e2g", "240ms", "is-bad"),
      },
    },
    {
      title: { vi: "Quay về bản đạt Gate", en: "Keep serving the passing version" }, kind: "answer",
      body: { vi: "Code trả lý do latency và chọn r1. Với bản đã rollout, có thể quay lại manifest r1 khi vượt tiêu chí đã chốt.", en: "The script reports latency and chooses r1. For an active rollout, restore the r1 manifest when an agreed boundary is breached." },
      lines: [9], watch: { focus: "Serve r1" }, verdict: "ac", fit: "all",
      scene: {
        gate: { cls: "is-warn", sub: '["latency"]' }, app: { cls: "is-good", text: "r1", delay: 640, fx: { type: "hop", amp: 0.2 } },
        r1: p95("r1 160 ms", 160, "is-good"), r2: p95("r2 240 ms", 240, "is-bad", 0.6),
        cap: { o: 1 },
        e2g: { p: 1 }, g2a: draw("v-eq", 200), pk: send("g2a", "r1", "is-good", 420),
      },
    },
    {
      title: { vi: "Ghi bằng chứng trước khi mở tải", en: "Record evidence before ramping up" }, kind: "recap",
      body: { vi: "Thử giảm latency rồi tạo Release Note gồm Quality, giới hạn, Fallback và điều kiện rollback.", en: "Try a lower latency and write a release note with quality, limitations, fallback, and rollback triggers." },
      lines: [12], watch: { focus: "Rollout note" }, verdict: "ac", fit: "all",
      scene: {
        gate: { sub: "cap: p95 200" }, app: { cls: "is-good", text: "r1" },
        r1: p95("r1 160 ms", 160, "is-good"), r2: p95("r2 retry?", 240, "is-warn"),
        cap: { o: 1 }, note: { cls: "is-active", o: 1, from: { o: 0, s: 0.7 }, delay: 400, ease: "back" },
        e2g: { p: 1 }, g2a: { p: 1, cls: "v-eq" }, a2n: draw("v-eq", 200), pk: send("a2n", "r1", "is-good", 420),
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("eval", { shape: shapes.entity({ icon: "eval", title: "EVAL SET", label: "20 cases" }), x: -4.8, y: 0, shadow: true });
  scene.add("gate", { shape: shapes.shield({ title: "GATE", label: "release()", sub: "" }), x: 0, y: 0, shadow: true });
  scene.add("app", { shape: shapes.server({ title: "SERVING", label: "r1" }), x: 4.8, y: 0, shadow: true });
  scene.add("r1", { shape: shapes.bar({ maxW: 240, label: "r1 baseline" }), x: 0, y: 4.5, w: 0 });
  scene.add("r2", { shape: shapes.bar({ maxW: 240, label: "r2 candidate" }), x: 0, y: 6.6, w: 0 });
  // the bars are left-aligned at -120 px, so 200 ms sits at +80 px
  scene.add("cap", { shape: shapes.pill({ text: "↑ cap 200 ms" }), x: 80 / 62, y: 8.4, o: 0 });
  scene.add("note", { shape: shapes.doc({ title: "RELEASE NOTE", label: "rollback: r1", sub: "quality · limits · fallback" }), x: 4.8, y: 6, o: 0 });
  scene.add("pk", { shape: shapes.packet({ text: "r2" }), o: 0, at: 0.5 });
  scene.link("e2g", { from: "eval", to: "gate", anchor: "center", arrow: true, bend: 0 });
  scene.link("g2a", { from: "gate", to: "app", anchor: "center", arrow: true, bend: 0 });
  scene.link("a2n", { from: "app", to: "note", anchor: "center", arrow: true, bend: 0 });
}

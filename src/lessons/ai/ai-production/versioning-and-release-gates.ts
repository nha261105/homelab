import type { Lesson } from "../../../lib/types";

// a packet travels along a link and stays in the middle of it
const send = (follow: string, cls = "is-active", delay = 280) => ({ follow, at: 0.55, from: { at: 0.15, o: 0 }, o: 1, cls, delay, dur: 420 });
const draw = (cls = "", delay = 0) => ({ p: 1, from: { p: 0 }, cls, delay, dur: 380 });

// every step states the candidate caption, both gate and app labels, the grounding bars and the rollback target
const release = (gate: string, live: string, grounding = 0.88) => ({
  gate: { text: gate }, app: { text: live },
  g1: { text: "current 0.93", w: 186 }, g2: { text: `new ${grounding.toFixed(2)}`, w: grounding * 200 },
});
const bar = (grounding: number, cls: string) => ({ o: 1, text: `new ${grounding.toFixed(2)}`, w: grounding * 200, from: { w: 0 }, cls, delay: 280, dur: 600 });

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
  legend: [
    { cls: "acc", label: { vi: "đang xét", en: "in focus" } },
    { cls: "ac", label: { vi: "đạt / đang chạy", en: "passing / live" } },
    { cls: "tle", label: { vi: "không đạt Gate", en: "fails the gate" } },
    { cls: "dim", label: { vi: "bị loại", en: "rejected" } },
  ],
  steps: [
    {
      title: { vi: "Ghi đủ cấu hình đang chạy", en: "Record the serving configuration" }, kind: "problem",
      body: { vi: "Bản đang chạy dùng Model m1, Prompt p1 và Index i1. Eval Dataset e1 cho kết quả Grounding 0,93.", en: "Production uses model m1, prompt p1, and index i1. Evaluation set e1 gives grounding of 0.93." },
      lines: [1], watch: { focus: "m1 / p1 / i1" }, verdict: "run", fit: "all",
      scene: {
        ...release("eval e1", "p1 / i1"),
        cur: { cls: "is-active" }, evals: { cls: "is-active" }, e2g: draw(), set: send("e2g"),
        g1: { o: 1, text: "current 0.93", w: 186, from: { w: 0 }, delay: 640, dur: 600 }, need: { o: 1 },
      },
    },
    {
      title: { vi: "So bản ứng viên trên cùng Eval", en: "Compare on the same eval set" }, kind: "concept",
      body: { vi: "Model vẫn m1 nhưng Prompt và Index thay đổi. Dùng e1 cho cả hai.", en: "The model stays at m1 but prompt and index change. Use e1 for both." },
      lines: [3], watch: { focus: "m1 / p2 / i2" }, verdict: "run", fit: "all",
      scene: {
        ...release("same eval e1", "p1 / i1"),
        cand: { o: 1, cls: "is-active", from: { o: 0, s: 0.7 }, ease: "back" }, gate: { text: "same eval e1", cls: "is-active" },
        g1: { o: 1, text: "current 0.93", w: 186 }, need: { o: 1 },
        e2g: { p: 1 }, c2g: draw("", 280), n2g: draw("", 280), m1: send("c2g", "is-active", 440), m2: send("n2g", "is-active", 440),
      },
    },
    {
      title: { vi: "Đọc Gate đã chốt", en: "Evaluate against the gate" }, kind: "step",
      body: { vi: "Bản mới nhanh hơn với p95 150 ms nhưng Grounding 0,88 thấp hơn ngưỡng 0,90.", en: "The candidate is faster at 150 ms p95, but grounding of 0.88 falls below the 0.90 requirement." },
      lines: [5], watch: { focus: "0.88 grounding" }, verdict: "run", fit: "all",
      scene: {
        ...release("0.88 < 0.90", "p1 / i1"),
        gate: { text: "0.88 < 0.90", cls: "is-bad", delay: 900, fx: "shake" }, cand: { o: 1, cls: "is-warn", delay: 900 },
        g1: { o: 1, text: "current 0.93", w: 186 }, g2: bar(0.88, "is-bad"), need: { o: 1 },
        e2g: { p: 1 }, c2g: { p: 1 }, n2g: { p: 1, cls: "v-lt" },
      },
    },
    {
      title: { vi: "Giữ phiên bản đạt chuẩn", en: "Keep the passing release" }, kind: "answer",
      body: { vi: "Gate từ chối bản mới. App giữ nguyên cặp Prompt và Index đã triển khai.", en: "The gate rejects the candidate. The app keeps the current prompt and index pair." },
      lines: [7], watch: { focus: "Keep p1 / i1" }, verdict: "ac", fit: "all",
      scene: {
        ...release("reject", "p1 / i1"),
        gate: { text: "reject", cls: "is-bad" }, cand: { o: 0.55, cls: "is-out" },
        app: { text: "p1 / i1", cls: "is-good", delay: 640, fx: { type: "hop", amp: 0.25 } },
        g1: { o: 1, text: "current 0.93", w: 186 }, g2: { o: 1, text: "new 0.88", w: 176, cls: "is-bad" }, need: { o: 1 },
        e2g: { p: 1 }, c2g: { p: 1 }, n2g: { p: 1, cls: "v-lt" }, g2a: draw("v-lt"), keep: send("g2a", "is-warn"),
      },
    },
    {
      title: { vi: "Giữ cấu hình để quay lui", en: "Retain a rollback target" }, kind: "recap",
      body: { vi: "Sửa Grounding lên 0,91 rồi chạy lại. Ghi manifest hoàn chỉnh để có thể quay lui đúng Prompt, Index và Model cùng lúc.", en: "Raise grounding to 0.91 and rerun. Keep a complete release manifest so the prompt, index, and model can roll back together." },
      lines: [9], watch: { focus: "Rollback ID" }, verdict: "ac", fit: "all",
      scene: {
        ...release("pass", "p2 / i2", 0.91),
        cand: { o: 1, cls: "is-active" }, gate: { text: "pass", cls: "is-good", delay: 500 },
        app: { text: "p2 / i2", cls: "is-good", delay: 640 },
        g1: { o: 1, text: "current 0.93", w: 186 }, g2: bar(0.91, "is-good"), need: { o: 1 },
        e2g: { p: 1 }, n2g: { p: 1 }, g2a: draw("v-eq", 500),
        log: { o: 1, cls: "is-active", delay: 900 }, a2r: draw("", 640), old: send("a2r", "is-active", 800),
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("evals", { shape: shapes.db({ title: "EVAL SET", label: "e1" }), x: 0, y: -4.6, shadow: true });
  scene.add("cur", { shape: shapes.doc({ title: "CURRENT", label: "m1 / p1 / i1", sub: "p95 170 ms" }), x: -4.7, y: 0, shadow: true });
  scene.add("gate", { shape: shapes.shield({ title: "RELEASE GATE", label: "eval e1", w: 180 }), x: 0, y: 0, shadow: true });
  scene.add("cand", { shape: shapes.doc({ title: "CANDIDATE", label: "m1 / p2 / i2", sub: "p95 150 ms" }), x: 4.7, y: 0, o: 0, shadow: true });
  scene.add("app", { shape: shapes.server({ title: "LIVE APP", label: "p1 / i1" }), x: 0, y: 4.8, shadow: true });
  scene.add("g1", { shape: shapes.bar({ maxW: 200, label: "current 0.93" }), x: -4.7, y: 2.7, w: 186, o: 0 });
  scene.add("g2", { shape: shapes.bar({ maxW: 200, label: "new 0.88" }), x: -4.7, y: 4.1, w: 176, o: 0 });
  scene.add("need", { shape: shapes.pill({ text: "grounding ≥ 0.90" }), x: -4.7, y: 5.5, o: 0 });
  scene.add("log", { shape: shapes.db({ title: "ROLLBACK", label: "p1 / i1" }), x: 4.7, y: 4.9, o: 0, shadow: true });
  for (const [id, text] of [["set", "e1"], ["m1", "p1/i1"], ["m2", "p2/i2"], ["keep", "keep"], ["old", "m1·p1·i1"]])
    scene.add(id, { shape: shapes.packet({ text }), o: 0, at: 0.5 });
  scene.link("e2g", { from: "evals", to: "gate", anchor: "center", arrow: true, bend: 0 });
  scene.link("c2g", { from: "cur", to: "gate", anchor: "center", arrow: true, bend: 0 });
  scene.link("n2g", { from: "cand", to: "gate", anchor: "center", arrow: true, bend: 0 });
  scene.link("g2a", { from: "gate", to: "app", anchor: "center", arrow: true, bend: 0 });
  scene.link("a2r", { from: "app", to: "log", anchor: "center", arrow: true, bend: 0 });
}

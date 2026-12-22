import type { Lesson } from "../../../lib/types";

// a packet travels along a link and stays in the middle of it
const send = (follow: string, cls = "is-active", delay = 280) => ({ follow, at: 0.55, from: { at: 0.15, o: 0 }, o: 1, cls, delay, dur: 420 });
const draw = (cls = "", delay = 0) => ({ p: 1, from: { p: 0 }, cls, delay, dur: 380 });

// the four tickets of one batch: topic under the tile, confidence under the topic
const batch = (rows: [string, string][], cls: string[] = []) =>
  Object.fromEntries(rows.map(([text, sub], i) => [`t${i}`, { text, sub, cls: cls[i] ?? "" }]));
const BASE: [string, string][] = [["delivery", ".9"], ["delivery", ".8"], ["delivery", ".7"], ["returns", ".9"]];
const TODAY: [string, string][] = [["delivery", ".9"], ["returns", ".8"], ["subscription", ".52"], ["subscription", ".36"]];
// share of each topic in the batch, on a 240 px track
const share = (d: number, r: number, s: number, cls = "") => ({
  bd: { text: `delivery ${d}/4`, w: d * 60, o: 1 },
  br: { text: `returns ${r}/4`, w: r * 60, o: 1 },
  bs: { text: `subscription ${s}/4`, w: s * 60, o: 1, cls },
});
const who = (text: string) => ({ who: { text } });
const hideShare = { bd: { text: "delivery 1/4", w: 60 }, br: { text: "returns 1/4", w: 60 }, bs: { text: "subscription 2/4", w: 120 } };
const AUTO = ["is-good", "is-good", "is-warn", "is-warn"];

export const lesson: Lesson = {
  track: "ai", topic: "ai-production", slug: "drift-and-human-review",
  title: { vi: "Data Drift và Human Review", en: "Data drift and human review" },
  added: "2026-11-29",
  summary: { vi: "Bốn ticket ban đầu có ba delivery và một returns. Tất cả đạt ngưỡng review.", en: "The first four tickets include three delivery and one returns. All clear the review threshold." },
  level: "hard", minutes: 8, time: "Python", memory: "Review Queue",
  goal: { vi: "Theo dõi Review 0% → 50%.", en: "Follow Review 0% → 50%." },
  codeLang: "Python",
  code: [
    "from collections import Counter",
    "baseline=[(\"delivery\",.9),(\"delivery\",.8),(\"delivery\",.7),(\"returns\",.9)]",
    "today=[(\"delivery\",.9),(\"returns\",.8),(\"subscription\",.52),(\"subscription\",.36)]",
    "known={\"delivery\",\"returns\"}",
    "def report(rows):",
    "    topics=Counter(kind for kind,_ in rows)",
    "    review=sum(kind not in known or confidence&lt;.6 for kind,confidence in rows)",
    "    return dict(topics), review/len(rows)",
    "print(report(baseline))",
    "print(report(today))",
  ],
  watch: [{ key: "focus", label: { vi: "Tín hiệu", en: "Signal" } }],
  practice: [
    { src: "NIST", name: "AI Risk Management Framework", lv: "★☆☆", url: "https://www.nist.gov/itl/ai-risk-management-framework" },
  ],
  sceneOptions: { unit: 62 },
  legend: [
    { cls: "acc", label: { vi: "đang xét", en: "in focus" } },
    { cls: "ac", label: { vi: "tự động / đã gán nhãn", en: "automated / labelled" } },
    { cls: "wa", label: { vi: "cần người duyệt", en: "needs review" } },
  ],
  steps: [
    {
      title: { vi: "Ghi phân bố tham chiếu", en: "Record the reference distribution" }, kind: "problem",
      body: { vi: "Bốn ticket ban đầu có ba delivery và một returns. Tất cả đạt ngưỡng review.", en: "The first four tickets include three delivery and one returns. All clear the review threshold." },
      lines: [1], watch: { focus: "Baseline" }, verdict: "run", fit: "all",
      scene: {
        ...batch(BASE, ["is-active", "is-active", "is-active", "is-active"]), ...who("baseline"),
        ...share(3, 1, 0),
      },
    },
    {
      title: { vi: "Nhìn thấy nhóm mới xuất hiện", en: "Detect a newly observed topic" }, kind: "concept",
      body: { vi: "Lô mới có hai ticket subscription, chiếm một nửa. Taxonomy của app chưa có nhóm này.", en: "The new batch contains two subscription tickets, half of the batch. The app taxonomy does not cover this topic." },
      lines: [3], watch: { focus: "New topic" }, verdict: "run", fit: "all",
      scene: {
        ...batch(TODAY, ["", "", "is-warn", "is-warn"]), ...who("today"),
        ...share(1, 1, 2, "is-warn"),
      },
    },
    {
      title: { vi: "Kiểm tra nhãn và confidence", en: "Check class and confidence" }, kind: "step",
      body: { vi: "Chuyển duyệt nếu nhóm chưa biết hoặc confidence dưới 0,6. Đây là chính sách minh họa, không chứng minh độ chính xác.", en: "Review if the topic is unknown or confidence is below 0.6. This is a sample policy and does not establish accuracy." },
      lines: [5], watch: { focus: "Review gate" }, verdict: "run", fit: "all",
      scene: {
        ...batch(TODAY, AUTO), ...who("today"), ...hideShare,
        gate: { o: 1, cls: "is-active" }, queue: { o: 1, text: "sub · sub", cls: "is-warn", delay: 640 },
        g2q: draw("v-lt", 280), two: send("g2q", "is-warn", 400),
      },
    },
    {
      title: { vi: "Đo tỷ lệ chuyển duyệt", en: "Measure the review rate" }, kind: "answer",
      body: { vi: "Baseline không chuyển ca nào. Lô mới chuyển hai trên bốn.", en: "The baseline sends none to review. The new batch sends two of four." },
      lines: [8], watch: { focus: "Review 0% → 50%" }, verdict: "ac", fit: "all",
      scene: {
        ...batch(TODAY, AUTO), ...who("today"), ...hideShare,
        gate: { o: 1 }, queue: { o: 1, text: "sub · sub", cls: "is-warn" }, g2q: { p: 1, cls: "v-lt" },
        r0: { o: 1, w: 0 }, r1: { o: 1, w: 120, from: { w: 0 }, cls: "is-warn", delay: 500, dur: 600 },
      },
    },
    {
      title: { vi: "Thu nhãn để đo lại", en: "Collect labels to re-evaluate" }, kind: "recap",
      body: { vi: "Lấy mẫu cả ticket đã chạy tự động và ticket chuyển duyệt. Dùng nhãn của người kiểm tra để đo lỗi trước khi đổi ngưỡng.", en: "Sample both automated and reviewed tickets. Use human labels to measure errors before changing the threshold." },
      lines: [10], watch: { focus: "New labels" }, verdict: "ac", fit: "all",
      scene: {
        ...batch(TODAY, ["is-active", "is-active", "is-active", "is-active"]), ...who("today"), ...hideShare,
        gate: { o: 1 }, queue: { o: 1, text: "sub · sub" }, g2q: { p: 1 },
        human: { o: 1, cls: "is-active" }, labels: { o: 1, cls: "is-good", delay: 900 },
        g2h: draw(), q2h: draw(), auto: send("g2h"), rev: send("q2h", "is-warn"),
        h2l: draw("v-eq", 500), lab: send("h2l", "is-good", 700),
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  [-2.85, -0.95, 0.95, 2.85].forEach((x, i) =>
    scene.add(`t${i}`, { shape: shapes.tile({ icon: "ticket", label: BASE[i][0], sub: BASE[i][1] }), x, y: 0, shadow: true }));
  scene.add("who", { shape: shapes.pill({ text: "baseline" }), x: 0, y: -3.2 });
  scene.add("bd", { shape: shapes.bar({ maxW: 240, label: "delivery 3/4" }), x: 0, y: 3.6, w: 180, o: 0 });
  scene.add("br", { shape: shapes.bar({ maxW: 240, label: "returns 1/4" }), x: 0, y: 5.2, w: 60, o: 0 });
  scene.add("bs", { shape: shapes.bar({ maxW: 240, label: "subscription 0/4" }), x: 0, y: 6.8, w: 0, o: 0 });
  scene.add("gate", { shape: shapes.shield({ title: "REVIEW GATE", label: "new | < .6", w: 176 }), x: -3.2, y: 4.6, o: 0, shadow: true });
  scene.add("queue", { shape: shapes.queue({ title: "REVIEW QUEUE", label: "sub · sub", slots: 2 }), x: 3.2, y: 4.6, o: 0, shadow: true });
  scene.add("r0", { shape: shapes.bar({ maxW: 240, label: "baseline 0%" }), x: 0, y: 8, w: 0, o: 0 });
  scene.add("r1", { shape: shapes.bar({ maxW: 240, label: "today 50%" }), x: 0, y: 9.6, w: 120, o: 0 });
  scene.add("human", { shape: shapes.entity({ icon: "user", title: "REVIEWER", label: "human" }), x: -3.2, y: 11.2, o: 0, shadow: true });
  scene.add("labels", { shape: shapes.db({ title: "LABELS", label: "human" }), x: 3.2, y: 11.2, o: 0, shadow: true });
  for (const [id, text] of [["two", "2×sub"], ["auto", "auto"], ["rev", "review"], ["lab", "label"]])
    scene.add(id, { shape: shapes.packet({ text }), o: 0, at: 0.5 });
  scene.link("g2q", { from: "gate", to: "queue", anchor: "center", arrow: true, bend: 0 });
  scene.link("g2h", { from: "gate", to: "human", anchor: "center", arrow: true, bend: 0 });
  scene.link("q2h", { from: "queue", to: "human", anchor: "center", arrow: true, bend: 0 });
  scene.link("h2l", { from: "human", to: "labels", anchor: "center", arrow: true, bend: 0 });
}

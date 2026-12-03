import type { Lesson } from "../../../lib/types";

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
  steps: [
    {
      title: { vi: "Ghi phân bố tham chiếu", en: "Record the reference distribution" }, kind: "problem",
      body: { vi: "Bốn ticket ban đầu có ba delivery và một returns. Tất cả đạt ngưỡng review.", en: "The first four tickets include three delivery and one returns. All clear the review threshold." },
      lines: [1], watch: { focus: "Baseline" }, verdict: "run", fit: "all",
      scene: {
        n0: { cls: "is-active" },
        n1: { o: 0.58 },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
      },
    },
    {
      title: { vi: "Nhìn thấy nhóm mới xuất hiện", en: "Detect a newly observed topic" }, kind: "concept",
      body: { vi: "Lô mới có hai ticket subscription, chiếm một nửa. Taxonomy của app chưa có nhóm này.", en: "The new batch contains two subscription tickets, half of the batch. The app taxonomy does not cover this topic." },
      lines: [3], watch: { focus: "New topic" }, verdict: "run", fit: "all",
      scene: {
        n1: { cls: "is-active" },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        e01: { p: 1, from: { p: 0 }, dur: 500 },
      },
    },
    {
      title: { vi: "Kiểm tra nhãn và confidence", en: "Check class and confidence" }, kind: "step",
      body: { vi: "Chuyển duyệt nếu nhóm chưa biết hoặc confidence dưới 0,6. Đây là chính sách minh họa, không chứng minh độ chính xác.", en: "Review if the topic is unknown or confidence is below 0.6. This is a sample policy and does not establish accuracy." },
      lines: [5], watch: { focus: "Review gate" }, verdict: "run", fit: "all",
      scene: {
        n2: { cls: "is-active" },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        e01: { p: 1 },
        e02: { p: 1, from: { p: 0 }, dur: 500 },
      },
    },
    {
      title: { vi: "Đo tỷ lệ chuyển duyệt", en: "Measure the review rate" }, kind: "answer",
      body: { vi: "Baseline không chuyển ca nào. Lô mới chuyển hai trên bốn.", en: "The baseline sends none to review. The new batch sends two of four." },
      lines: [8], watch: { focus: "Review 0% → 50%" }, verdict: "ac", fit: "all",
      scene: {
        n3: { cls: "is-good" },
        n4: { o: 0.58 },
        e01: { p: 1 },
        e02: { p: 1 },
        e13: { p: 1, from: { p: 0 }, dur: 500 },
      },
    },
    {
      title: { vi: "Thu nhãn để đo lại", en: "Collect labels to re-evaluate" }, kind: "recap",
      body: { vi: "Lấy mẫu cả ticket đã chạy tự động và ticket chuyển duyệt. Dùng nhãn của người kiểm tra để đo lỗi trước khi đổi ngưỡng.", en: "Sample both automated and reviewed tickets. Use human labels to measure errors before changing the threshold." },
      lines: [10], watch: { focus: "New labels" }, verdict: "ac", fit: "all",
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
  scene.add("n0", { shape: shapes.block({ label: "Baseline", w: 86, h: 40 }), x: 0, y: 0, shadow: true });
  scene.add("n1", { shape: shapes.block({ label: "New topic", w: 95, h: 40 }), x: -1.65, y: 2.5, shadow: true });
  scene.add("n2", { shape: shapes.block({ label: "Review gate", w: 113, h: 40 }), x: 1.65, y: 2.5, shadow: true });
  scene.add("n3", { shape: shapes.block({ label: "Review 0% → 50%", w: 149, h: 40 }), x: -1.65, y: 5, shadow: true });
  scene.add("n4", { shape: shapes.block({ label: "New labels", w: 104, h: 40 }), x: 1.65, y: 5, shadow: true });
  scene.link("e01", { from: "n0", to: "n1", anchor: "center", arrow: true, bend: 0 });
  scene.link("e02", { from: "n0", to: "n2", anchor: "center", arrow: true, bend: 0 });
  scene.link("e13", { from: "n1", to: "n3", anchor: "center", arrow: true, bend: 0 });
  scene.link("e24", { from: "n2", to: "n4", anchor: "center", arrow: true, bend: 0 });
}

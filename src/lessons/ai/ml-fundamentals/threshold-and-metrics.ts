import type { Lesson } from "../../../lib/types";

// the six validation orders, highest score first: [score, actual label]
const ORDERS = [[".90", 1], [".75", 1], [".55", 1], [".35", 0], [".29", 1], [".10", 0]] as const;
// outcome of the first `flagged` orders being alerted: hit = good, false alert or miss = bad
const orders = (flagged: number, delay = 0) => Object.fromEntries(ORDERS.map(([, y], i) =>
  [`s${i}`, { cls: i < flagged ? (y ? "is-good" : "is-bad") : y && flagged ? "is-warn" : "", delay: delay + i * 50 }]));
// the window over the alerted orders
const flag = (n: 2 | 4) => ({ x: n === 4 ? -1.3 : -2.6, w: n === 4 ? 314 : 153, o: 1 });
const cell = (text: string, cls = "", delay = 0) => ({ text, cls, delay });
const metric = (text: string, v: number, cls = "is-active", delay = 0) => ({ text, w: v * 180, cls, delay, o: v ? 1 : 0.55 });

export const lesson: Lesson = {
  track: "ai", topic: "ml-fundamentals", slug: "threshold-and-metrics",
  title: { vi: "Threshold, Precision và Recall", en: "Thresholds, precision, and recall" },
  added: "2026-11-29",
  summary: { vi: "Sáu đơn có bốn trường hợp giao trễ. Ta chỉ đổi Threshold trên cùng bộ Validation.", en: "Six orders include four late deliveries. Only the threshold changes on the same validation set." },
  level: "basic", minutes: 8, time: "Python", memory: "Confusion Matrix",
  goal: { vi: "Theo dõi P / R.", en: "Follow P / R." },
  codeLang: "Python",
  code: [
    "from sklearn.metrics import confusion_matrix, precision_score, recall_score",
    "y = [1,1,1,0,1,0]",
    "p = [.90,.75,.55,.35,.29,.10]",
    "for threshold in [.3,.7]:",
    "    pred = [int(score &gt;= threshold) for score in p]",
    "    tn, fp, fn, tp = confusion_matrix(y,pred,labels=[0,1]).ravel()",
    "    print(threshold, tn, fp, fn, tp, precision_score(y,pred), recall_score(y,pred))",
  ],
  watch: [{ key: "focus", label: { vi: "Đang đo", en: "Measured" } }],
  practice: [
    { src: "scikit-learn", name: "Metrics and scoring", lv: "★☆☆", url: "https://scikit-learn.org/stable/modules/model_evaluation.html" },
  ],
  sceneOptions: { unit: 62 },
  legend: [
    { cls: "ac", label: { vi: "đúng", en: "correct" } },
    { cls: "wa", label: { vi: "báo nhầm / bỏ sót", en: "false alert / miss" } },
    { cls: "acc", label: { vi: "đang xét", en: "in focus" } },
  ],
  steps: [
    {
      title: { vi: "Giữ cùng nhãn thật", en: "Use the same ground truth" }, kind: "problem",
      body: { vi: "Sáu đơn có bốn trường hợp giao trễ. Ta chỉ đổi Threshold trên cùng bộ Validation.", en: "Six orders include four late deliveries. Only the threshold changes on the same validation set." },
      lines: [1], watch: { focus: "6 scores" }, verdict: "run", fit: "all",
      scene: {
        ...orders(0), flagged: { x: -1.3, w: 314, o: 0 }, rule: { x: 0, text: "validation · 6 scores" },
        n0: cell("?"), n1: cell("?"), n2: cell("?"), n3: cell("?"), n4: metric("P = —", 0, ""), n5: metric("R = —", 0, ""),
        test: { o: 0 },
      },
    },
    {
      title: { vi: "Đếm kết quả ở ngưỡng thấp", en: "Count at the lower cutoff" }, kind: "concept",
      body: { vi: "Ngưỡng 0,3 cho TP=3, FP=1, FN=1, TN=1. Precision và Recall cùng là 0,75.", en: "Threshold 0.3 yields TP=3, FP=1, FN=1, TN=1. Both precision and recall are 0.75." },
      lines: [3], watch: { focus: "t=0.3" }, verdict: "run", fit: "all",
      scene: {
        ...orders(4, 300), flagged: { ...flag(4), from: { w: 0, x: -3.25 }, dur: 520 }, rule: { x: -1.3, text: "alert: p ≥ 0.3" },
        n3: cell("3", "is-good", 640), n1: cell("1", "is-bad", 700), n2: cell("1", "is-bad", 700), n0: cell("1", "is-active", 700),
        n4: metric("P = 0.75", 0.75, "is-active", 700), n5: metric("R = 0.75", 0.75, "is-active", 700), test: { o: 0 },
      },
    },
    {
      title: { vi: "Đếm kết quả ở ngưỡng cao", en: "Count at the higher cutoff" }, kind: "step",
      body: { vi: "Ngưỡng 0,7 cho TP=2, FP=0, FN=2, TN=2. Precision lên 1, Recall giảm còn 0,5.", en: "Threshold 0.7 yields TP=2, FP=0, FN=2, TN=2. Precision rises to 1 and recall falls to 0.5." },
      lines: [4], watch: { focus: "t=0.7" }, verdict: "run", fit: "all",
      scene: {
        ...orders(2, 300), flagged: { ...flag(2), dur: 520 }, rule: { x: -2.6, text: "alert: p ≥ 0.7" },
        n3: cell("2", "is-good", 640), n1: cell("0", "is-active", 700), n2: cell("2", "is-bad", 700), n0: cell("2", "is-active", 700),
        n4: metric("P = 1", 1, "is-active", 700), n5: metric("R = 0.5", 0.5, "is-warn", 700), test: { o: 0 },
      },
    },
    {
      title: { vi: "So chi phí báo sai và bỏ sót", en: "Compare false alerts and misses" }, kind: "answer",
      body: { vi: "Ngưỡng thấp bắt thêm một ca trễ nhưng báo nhầm thêm một lần. Chọn theo chi phí vận hành của mỗi lỗi.", en: "The lower threshold catches one more late order but sends one extra false alert. Choose based on operational costs for both errors." },
      lines: [5], watch: { focus: "P / R" }, verdict: "ac", fit: "all",
      scene: {
        ...orders(4), s0: {}, s1: {}, s4: {}, s5: {},
        s2: { cls: "is-good", delay: 300, fx: "hop" }, s3: { cls: "is-bad", delay: 640, fx: "shake" },
        flagged: { ...flag(4), dur: 520 }, rule: { x: -1.3, text: "0.7 → 0.3: +1 caught, +1 false alert" },
        n3: cell("2→3", "is-good", 300), n2: cell("2→1", "is-good", 300), n1: cell("0→1", "is-bad", 640), n0: cell("2→1", "", 640),
        n4: metric("P: 1 → 0.75", 0.75, "is-warn", 700), n5: metric("R: 0.5 → 0.75", 0.75, "is-good", 700), test: { o: 0 },
      },
    },
    {
      title: { vi: "Chốt rồi mới đo Test", en: "Lock it before testing" }, kind: "recap",
      body: { vi: "Đổi giả định chi phí rồi chọn ngưỡng bằng Validation. Sau khi chốt, dùng Test giữ riêng để báo metric cuối.", en: "Change the cost assumptions and select the cutoff on validation. Once fixed, report final metrics on a held-out test set." },
      lines: [7], watch: { focus: "Lock threshold" }, verdict: "ac", fit: "all",
      scene: {
        ...orders(0), flagged: { x: -1.3, w: 314, o: 0 }, rule: { x: 0, text: "pick t on validation → lock" },
        n0: cell("?"), n1: cell("?"), n2: cell("?"), n3: cell("?"), n4: metric("P = —", 0, ""), n5: metric("R = —", 0, ""),
        test: { o: 1, cls: "is-active", from: { o: 0, z: 1.2 }, ease: "drop", land: true, delay: 500 },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("flagged", { shape: shapes.frame({ h: 95, top: -67 }), x: -1.3, y: 0, w: 314, o: 0, layer: "back" });
  ORDERS.forEach(([p, y], i) => scene.add(`s${i}`, { shape: shapes.block({ label: p, sub: `y=${y}`, w: 62 }), x: -3.25 + i * 1.3, y: 0, shadow: true }));
  scene.add("rule", { shape: shapes.pill({ text: "validation · 6 scores" }), x: 0, y: -2.4 });
  // confusion matrix: rows = actual late / on time, columns = alerted / not
  for (const [id, sub, x, y] of [["n3", "TP", -3, 4.5], ["n2", "FN", -1.6, 4.5], ["n1", "FP", -3, 7.6], ["n0", "TN", -1.6, 7.6]] as const)
    scene.add(id, { shape: shapes.block({ label: "?", sub, w: 72 }), x, y, shadow: true });
  scene.add("n4", { shape: shapes.bar({ maxW: 180, label: "P = —" }), x: 2.4, y: 4.5, w: 0 });
  scene.add("n5", { shape: shapes.bar({ maxW: 180, label: "R = —" }), x: 2.4, y: 7.6, w: 0 });
  scene.add("test", { shape: shapes.tile({ icon: "lock", label: "TEST", sub: "held out" }), x: 5.4, y: 1, o: 0, shadow: true });
}

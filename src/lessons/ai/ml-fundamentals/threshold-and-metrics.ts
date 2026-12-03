import type { Lesson } from "../../../lib/types";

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
  steps: [
    {
      title: { vi: "Giữ cùng nhãn thật", en: "Use the same ground truth" }, kind: "problem",
      body: { vi: "Sáu đơn có bốn trường hợp giao trễ. Ta chỉ đổi Threshold trên cùng bộ Validation.", en: "Six orders include four late deliveries. Only the threshold changes on the same validation set." },
      lines: [1], watch: { focus: "6 scores" }, verdict: "run", fit: "all",
      scene: {
        n0: { text: "?", cls: "is-active" },
        n1: { text: "?", cls: "is-active" },
        n2: { text: "?", cls: "is-active" },
        n3: { text: "?", cls: "is-active" },
        n4: { text: "—", cls: "is-active" },
        n5: { text: "—", cls: "is-active" },
      },
    },
    {
      title: { vi: "Đếm kết quả ở ngưỡng thấp", en: "Count at the lower cutoff" }, kind: "concept",
      body: { vi: "Ngưỡng 0,3 cho TP=3, FP=1, FN=1, TN=1. Precision và Recall cùng là 0,75.", en: "Threshold 0.3 yields TP=3, FP=1, FN=1, TN=1. Both precision and recall are 0.75." },
      lines: [3], watch: { focus: "t=0.3" }, verdict: "run", fit: "all",
      scene: {
        n0: { text: "1", cls: "is-active" },
        n1: { text: "1", cls: "is-active" },
        n2: { text: "1", cls: "is-active" },
        n3: { text: "3", cls: "is-active" },
        n4: { text: "0.75", cls: "is-active" },
        n5: { text: "0.75", cls: "is-active" },
      },
    },
    {
      title: { vi: "Đếm kết quả ở ngưỡng cao", en: "Count at the higher cutoff" }, kind: "step",
      body: { vi: "Ngưỡng 0,7 cho TP=2, FP=0, FN=2, TN=2. Precision lên 1, Recall giảm còn 0,5.", en: "Threshold 0.7 yields TP=2, FP=0, FN=2, TN=2. Precision rises to 1 and recall falls to 0.5." },
      lines: [4], watch: { focus: "t=0.7" }, verdict: "run", fit: "all",
      scene: {
        n0: { text: "2", cls: "is-active" },
        n1: { text: "0", cls: "is-active" },
        n2: { text: "2", cls: "is-active" },
        n3: { text: "2", cls: "is-active" },
        n4: { text: "1", cls: "is-active" },
        n5: { text: "0.5", cls: "is-active" },
      },
    },
    {
      title: { vi: "So chi phí báo sai và bỏ sót", en: "Compare false alerts and misses" }, kind: "answer",
      body: { vi: "Ngưỡng thấp bắt thêm một ca trễ nhưng báo nhầm thêm một lần. Chọn theo chi phí vận hành của mỗi lỗi.", en: "The lower threshold catches one more late order but sends one extra false alert. Choose based on operational costs for both errors." },
      lines: [5], watch: { focus: "P / R" }, verdict: "ac", fit: "all",
      scene: {
        n0: { text: "2", cls: "" },
        n1: { text: "0", cls: "" },
        n2: { text: "2", cls: "" },
        n3: { text: "2", cls: "is-active" },
        n4: { text: "1", cls: "" },
        n5: { text: "0.5", cls: "" },
      },
    },
    {
      title: { vi: "Chốt rồi mới đo Test", en: "Lock it before testing" }, kind: "recap",
      body: { vi: "Đổi giả định chi phí rồi chọn ngưỡng bằng Validation. Sau khi chốt, dùng Test giữ riêng để báo metric cuối.", en: "Change the cost assumptions and select the cutoff on validation. Once fixed, report final metrics on a held-out test set." },
      lines: [7], watch: { focus: "Lock threshold" }, verdict: "ac", fit: "all",
      scene: {
        n0: { text: "2", cls: "" },
        n1: { text: "0", cls: "" },
        n2: { text: "2", cls: "" },
        n3: { text: "2", cls: "" },
        n4: { text: "1", cls: "is-active" },
        n5: { text: "0.5", cls: "" },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("n0", { shape: shapes.block({ label: "?", sub: "TN", w: 92, h: 40 }), x: -1.63, y: 0.0, shadow: true });
  scene.add("n1", { shape: shapes.block({ label: "?", sub: "FP", w: 92, h: 40 }), x: 0.0, y: 0.0, shadow: true });
  scene.add("n2", { shape: shapes.block({ label: "?", sub: "FN", w: 92, h: 40 }), x: 1.63, y: 0.0, shadow: true });
  scene.add("n3", { shape: shapes.block({ label: "?", sub: "TP", w: 92, h: 40 }), x: -1.63, y: 3.13, shadow: true });
  scene.add("n4", { shape: shapes.block({ label: "—", sub: "Precision", w: 92, h: 40 }), x: 0.0, y: 3.13, shadow: true });
  scene.add("n5", { shape: shapes.block({ label: "—", sub: "Recall", w: 92, h: 40 }), x: 1.63, y: 3.13, shadow: true });
}

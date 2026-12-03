import type { Lesson } from "../../../lib/types";

export const lesson: Lesson = {
  track: "ai", topic: "ml-fundamentals", slug: "classification-probability",
  title: { vi: "Classification và xác suất dự đoán", en: "Classification and predicted probabilities" },
  added: "2026-11-29",
  summary: { vi: "Đơn giao trễ có Label 1, đơn đúng hạn có 0. Feature là khoảng cách trên một tập giả cân đối.", en: "A late order has label 1 and an on-time order 0. Distance is the feature in a balanced fixture." },
  level: "basic", minutes: 8, time: "Python", memory: "Logistic Regression",
  goal: { vi: "Theo dõi Cutoff 0.7.", en: "Follow Cutoff 0.7." },
  codeLang: "Python",
  code: [
    "import numpy as np",
    "from sklearn.linear_model import LogisticRegression",
    "x = [[1],[2],[3],[7],[8],[9]]",
    "y = [0,0,0,1,1,1]",
    "model = LogisticRegression().fit(x,y)",
    "points = [[2],[5],[8]]",
    "p = model.predict_proba(points)[:,1]",
    "assert p[0] &lt; p[1] &lt; p[2]",
    "assert np.allclose(p[1], 0.5, atol=0.02)",
    "for distance, score in zip(points,p):",
    "    print(distance[0], round(score,3), int(score &gt;= .7))",
  ],
  watch: [{ key: "focus", label: { vi: "Đang đo", en: "Measured" } }],
  practice: [
    { src: "Google", name: "Machine Learning Crash Course", lv: "★☆☆", url: "https://developers.google.com/machine-learning/crash-course" },
  ],
  sceneOptions: { unit: 62 },
  steps: [
    {
      title: { vi: "Chốt nhãn dương tính", en: "Define the positive class" }, kind: "problem",
      body: { vi: "Đơn giao trễ có Label 1, đơn đúng hạn có 0. Feature là khoảng cách trên một tập giả cân đối.", en: "A late order has label 1 and an on-time order 0. Distance is the feature in a balanced fixture." },
      lines: [3, 4], watch: { focus: "Late = 1" }, verdict: "run", fit: "all",
      scene: {
        n0: { cls: "is-active" },
        n1: { o: 0.58 },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
      },
    },
    {
      title: { vi: "Học từ sáu đơn mẫu", en: "Fit from six examples" }, kind: "concept",
      body: { vi: "Ba khoảng cách thấp không trễ, ba khoảng cách cao trễ. Logistic Regression học quan hệ tăng trong ví dụ.", en: "The three short distances are not late and the three long ones are. Logistic regression fits an increasing relationship in this fixture." },
      lines: [3, 4, 5], watch: { focus: "Logistic fit" }, verdict: "run", fit: "all",
      scene: {
        n1: { cls: "is-active" },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        e01: { p: 1, from: { p: 0 }, dur: 500 },
      },
    },
    {
      title: { vi: "Đọc xác suất lớp 1", en: "Read probability for class 1" }, kind: "step",
      body: { vi: "Dự đoán tại 2, 5 và 8 cho điểm tăng dần. Khoảng cách 5 nằm gần ranh giới nên điểm xấp xỉ 0,5.", en: "Scores increase for distances 2, 5, and 8. Distance 5 is near the boundary with probability approximately 0.5." },
      lines: [6, 7, 8, 9], watch: { focus: "p near 0.5" }, verdict: "run", fit: "all",
      scene: {
        n2: { cls: "is-active" },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        e01: { p: 1 },
        e12: { p: 1, from: { p: 0 }, dur: 500 },
      },
    },
    {
      title: { vi: "Quy đổi điểm thành hành động", en: "Convert score to a decision" }, kind: "answer",
      body: { vi: "Với Threshold 0,7, chỉ điểm của khoảng cách 8 được cảnh báo. Khi đổi Threshold, xác suất gốc không đổi.", en: "At threshold 0.7, only distance 8 triggers an alert. Changing the threshold leaves the underlying probabilities unchanged." },
      lines: [10, 11], watch: { focus: "Cutoff 0.7" }, verdict: "ac", fit: "all",
      scene: {
        n3: { cls: "is-good" },
        n4: { o: 0.58 },
        e01: { p: 1 },
        e12: { p: 1 },
        e23: { p: 1, from: { p: 0 }, dur: 500 },
      },
    },
    {
      title: { vi: "Đánh giá ý nghĩa của điểm", en: "Evaluate what the score means" }, kind: "recap",
      body: { vi: "Chạy script rồi in kết quả tại ngưỡng 0,3. Với dữ liệu thật, đo thêm Calibration trước khi diễn giải điểm 0,7 như tỷ lệ 70%.", en: "Run the script and print results at 0.3. With real data, assess calibration before treating score 0.7 as an empirical 70% rate." },
      lines: [7, 11], watch: { focus: "Calibration" }, verdict: "ac", fit: "all",
      scene: {
        n4: { cls: "is-good" },
        e01: { p: 1 },
        e12: { p: 1 },
        e23: { p: 1 },
        e34: { p: 1, from: { p: 0 }, dur: 500 },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("n0", { shape: shapes.block({ label: "Late = 1", w: 86, h: 40 }), x: -1.65, y: 0, shadow: true });
  scene.add("n1", { shape: shapes.block({ label: "Logistic fit", w: 122, h: 40 }), x: 1.65, y: 0, shadow: true });
  scene.add("n2", { shape: shapes.block({ label: "p near 0.5", w: 104, h: 40 }), x: 1.65, y: 2.5, shadow: true });
  scene.add("n3", { shape: shapes.block({ label: "Cutoff 0.7", w: 104, h: 40 }), x: -1.65, y: 2.5, shadow: true });
  scene.add("n4", { shape: shapes.block({ label: "Calibration", w: 113, h: 40 }), x: 0, y: 5, shadow: true });
  scene.link("e01", { from: "n0", to: "n1", anchor: "center", arrow: true, bend: 0 });
  scene.link("e12", { from: "n1", to: "n2", anchor: "center", arrow: true, bend: 0 });
  scene.link("e23", { from: "n2", to: "n3", anchor: "center", arrow: true, bend: 0 });
  scene.link("e34", { from: "n3", to: "n4", anchor: "center", arrow: true, bend: 0 });
}

import type { Lesson } from "../../../lib/types";

const draw = (cls = "", delay = 0) => ({ p: 1, from: { p: 0 }, cls, delay, dur: 380 });
const send = (follow: string, delay = 280, cls = "is-active") => ({ follow, at: 0.55, from: { at: 0.15, o: 0 }, o: 1, cls, delay, dur: 420 });

// labels of the six training orders: late ones (y = 1) stay marked
const data = (cls = "") => ({ c1: { cls }, c2: { cls }, c3: { cls }, c7: { cls: "is-warn" }, c8: { cls: "is-warn" }, c9: { cls: "is-warn" } });
// one probability bar per new order; fill = probability × 170 px
const bar = (d: number, p: string, cls = "is-active", delay = 0) => ({ text: `d=${d} · ${p}`, w: p === "?" ? 0 : Number(p) * 170, o: p === "?" ? 0.55 : 1, cls, delay });
const unread = () => ({ b2: bar(2, "?", ""), b5: bar(5, "?", ""), b8: bar(8, "?", "") });
const read = () => ({ b2: bar(2, "0.05"), b5: bar(5, "0.50"), b8: bar(8, "0.95") });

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
  legend: [
    { cls: "acc", label: { vi: "đang tính", en: "active" } },
    { cls: "wa", label: { vi: "đơn trễ / cảnh báo", en: "late / alert" } },
    { cls: "dim", label: { vi: "chưa tính", en: "not computed" } },
  ],
  steps: [
    {
      title: { vi: "Chốt nhãn dương tính", en: "Define the positive class" }, kind: "problem",
      body: { vi: "Đơn giao trễ có Label 1, đơn đúng hạn có 0. Feature là khoảng cách trên một tập giả cân đối.", en: "A late order has label 1 and an on-time order 0. Distance is the feature in a balanced fixture." },
      lines: [3, 4], watch: { focus: "Late = 1" }, verdict: "run", fit: "all",
      scene: {
        ...data("is-active"), ...unread(),
        model: { sub: "untrained", o: 0.58 }, cut: { text: "t = 0.7", o: 0 },
        v2: { text: "0", o: 0 }, v5: { text: "0", o: 0 }, v8: { text: "1", o: 0 }, calib: { o: 0 },
      },
    },
    {
      title: { vi: "Học từ sáu đơn mẫu", en: "Fit from six examples" }, kind: "concept",
      body: { vi: "Ba khoảng cách thấp không trễ, ba khoảng cách cao trễ. Logistic Regression học quan hệ tăng trong ví dụ.", en: "The three short distances are not late and the three long ones are. Logistic regression fits an increasing relationship in this fixture." },
      lines: [3, 4, 5], watch: { focus: "Logistic fit" }, verdict: "run", fit: "all",
      scene: {
        ...data(), ...unread(),
        model: { sub: "fit(x, y)", cls: "is-active", delay: 640 }, cut: { text: "t = 0.7", o: 0 },
        v2: { text: "0", o: 0 }, v5: { text: "0", o: 0 }, v8: { text: "1", o: 0 }, calib: { o: 0 },
        e2: draw(), e7: draw(), xy: send("e7"),
      },
    },
    {
      title: { vi: "Đọc xác suất lớp 1", en: "Read probability for class 1" }, kind: "step",
      body: { vi: "Dự đoán tại 2, 5 và 8 cho điểm tăng dần. Khoảng cách 5 nằm gần ranh giới nên điểm xấp xỉ 0,5.", en: "Scores increase for distances 2, 5, and 8. Distance 5 is near the boundary with probability approximately 0.5." },
      lines: [6, 7, 8, 9], watch: { focus: "p near 0.5" }, verdict: "run", fit: "all",
      scene: {
        ...data(), b2: bar(2, "0.05", "is-active", 400), b5: bar(5, "0.50", "is-active", 520), b8: bar(8, "0.95", "is-active", 640),
        model: { sub: "predict_proba", cls: "is-active" }, cut: { text: "t = 0.7", o: 0 },
        v2: { text: "0", o: 0 }, v5: { text: "0", o: 0 }, v8: { text: "1", o: 0 }, calib: { o: 0 },
        e2: { p: 1 }, e7: { p: 1 }, m2: draw(), m5: draw("", 100), m8: draw("", 200),
      },
    },
    {
      title: { vi: "Quy đổi điểm thành hành động", en: "Convert score to a decision" }, kind: "answer",
      body: { vi: "Với Threshold 0,7, chỉ điểm của khoảng cách 8 được cảnh báo. Khi đổi Threshold, xác suất gốc không đổi.", en: "At threshold 0.7, only distance 8 triggers an alert. Changing the threshold leaves the underlying probabilities unchanged." },
      lines: [10, 11], watch: { focus: "Cutoff 0.7" }, verdict: "ac", fit: "all",
      scene: {
        ...data(), ...read(), b2: bar(2, "0.05", ""), b5: bar(5, "0.50", ""), b8: bar(8, "0.95", "is-warn", 640),
        model: { sub: "predict_proba" }, cut: { text: "t = 0.7", o: 1, from: { o: 0 } },
        v2: { text: "0", o: 1, from: { o: 0 }, delay: 400 }, v5: { text: "0", o: 1, from: { o: 0 }, delay: 520 },
        v8: { text: "1", cls: "v-lt", o: 1, from: { o: 0 }, delay: 700 }, calib: { o: 0 },
        e2: { p: 1 }, e7: { p: 1 }, m2: { p: 1 }, m5: { p: 1 }, m8: { p: 1 },
      },
    },
    {
      title: { vi: "Đánh giá ý nghĩa của điểm", en: "Evaluate what the score means" }, kind: "recap",
      body: { vi: "Chạy script rồi in kết quả tại ngưỡng 0,3. Với dữ liệu thật, đo thêm Calibration trước khi diễn giải điểm 0,7 như tỷ lệ 70%.", en: "Run the script and print results at 0.3. With real data, assess calibration before treating score 0.7 as an empirical 70% rate." },
      lines: [7, 11], watch: { focus: "Calibration" }, verdict: "ac", fit: "all",
      scene: {
        ...data(), ...read(), b2: bar(2, "0.05", ""), b5: bar(5, "0.50", "is-warn", 500), b8: bar(8, "0.95", "is-warn"),
        model: { sub: "predict_proba" }, cut: { x: 2.65, text: "t = 0.3", o: 1, dur: 520 },
        v2: { text: "0", o: 1 }, v5: { text: "1", cls: "v-lt", o: 1, delay: 500, fx: "hop" }, v8: { text: "1", cls: "v-lt", o: 1 },
        calib: { o: 1, cls: "v-lt", from: { o: 0 }, delay: 700 },
        e2: { p: 1 }, e7: { p: 1 }, m2: { p: 1 }, m5: { p: 1 }, m8: { p: 1 },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  for (const [d, x] of [[1, -3.6], [2, -2.4], [3, -1.2], [7, 1.2], [8, 2.4], [9, 3.6]])
    scene.add(`c${d}`, { shape: shapes.block({ label: String(d) }), x, y: 0, shadow: true });
  scene.add("y0", { shape: shapes.pill({ text: "y = 0 · on time" }), x: -2.4, y: -2.6 });
  scene.add("y1", { shape: shapes.pill({ text: "y = 1 · late" }), x: 2.4, y: -2.6 });
  scene.add("model", { shape: shapes.model({ icon: "brain", label: "LogisticReg", sub: "untrained", w: 170 }), x: -2.2, y: 6.6, shadow: true });
  for (const [d, y] of [[2, 4.3], [5, 5.9], [8, 7.5]]) {
    scene.add(`b${d}`, { shape: shapes.bar({ maxW: 170, label: `d=${d} · ?` }), x: 3.2, y, w: 0 });
    scene.add(`v${d}`, { shape: shapes.pill({ text: "0" }), x: 5.4, y, o: 0 });
  }
  scene.add("cut", { shape: shapes.pill({ text: "t = 0.7" }), x: 3.74, y: 2.7, o: 0 });
  scene.add("calib", { shape: shapes.pill({ text: "calibration: 0.7 = 70%?" }), x: 3.2, y: 9.2, o: 0 });
  scene.add("xy", { shape: shapes.packet({ text: "x, y" }), o: 0, at: 0.5 });
  scene.link("e2", { from: "c2", to: "model", anchor: "center", arrow: true, bend: 0 });
  scene.link("e7", { from: "c7", to: "model", anchor: "center", arrow: true, bend: 0 });
  for (const d of [2, 5, 8]) scene.link(`m${d}`, { from: "model", to: `b${d}`, anchor: "center", arrow: true, bend: 0 });
}

import type { Lesson } from "../../../lib/types";

export const lesson: Lesson = {
  track: "ai", topic: "ml-fundamentals", slug: "regression-baseline",
  title: { vi: "Linear Regression và Baseline", en: "Linear regression and a baseline" },
  added: "2026-11-29",
  summary: { vi: "Dùng số món làm Feature. Bốn đơn Train lần lượt có 1–4 món với thời gian 4, 6, 8, 10 phút.", en: "Use item count as a feature. The four training orders have one through four items and take 4, 6, 8, and 10 minutes." },
  level: "basic", minutes: 8, time: "Python", memory: "scikit-learn MAE",
  goal: { vi: "Theo dõi MAE 6 vs 1.", en: "Follow MAE 6 vs 1." },
  codeLang: "Python",
  code: [
    "from sklearn.dummy import DummyRegressor",
    "from sklearn.linear_model import LinearRegression",
    "from sklearn.metrics import mean_absolute_error",
    "",
    "x = [[1],[2],[3],[4]]",
    "y = [4,6,8,10]",
    "test_x, actual = [[5],[6]], [13,13]",
    "for model in [DummyRegressor(strategy=\"median\"), LinearRegression()]:",
    "    pred = model.fit(x,y).predict(test_x)",
    "    print(pred.round(2).tolist(), round(mean_absolute_error(actual,pred),2))",
  ],
  watch: [{ key: "focus", label: { vi: "Đang đo", en: "Measured" } }],
  practice: [
    { src: "scikit-learn", name: "Metrics and scoring", lv: "★☆☆", url: "https://scikit-learn.org/stable/modules/model_evaluation.html" },
  ],
  sceneOptions: { unit: 62 },
  steps: [
    {
      title: { vi: "Dự đoán phút đóng gói", en: "Predict packing minutes" }, kind: "problem",
      body: { vi: "Dùng số món làm Feature. Bốn đơn Train lần lượt có 1–4 món với thời gian 4, 6, 8, 10 phút.", en: "Use item count as a feature. The four training orders have one through four items and take 4, 6, 8, and 10 minutes." },
      lines: [5, 6], watch: { focus: "4 orders" }, verdict: "run", fit: "all",
      scene: {
        n0: { cls: "is-active" },
        n1: { o: 0.58 },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
      },
    },
    {
      title: { vi: "Dựng Baseline trung vị", en: "Fit the median baseline" }, kind: "concept",
      body: { vi: "Baseline học trung vị 7 phút từ Train và trả 7 cho cả hai đơn mới.", en: "The baseline fits a training median of 7 minutes and predicts 7 for both new orders." },
      lines: [8, 9], watch: { focus: "Median 7" }, verdict: "run", fit: "all",
      scene: {
        n1: { cls: "is-active" },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        e01: { p: 1, from: { p: 0 }, dur: 500 },
      },
    },
    {
      title: { vi: "Fit đường Linear Regression", en: "Fit linear regression" }, kind: "step",
      body: { vi: "Đường học được tăng 2 phút mỗi món trong dữ liệu này. Dự đoán cho 5 và 6 món là 12 và 14.", en: "The fitted line adds two minutes per item in this dataset. It predicts 12 and 14 for five and six items." },
      lines: [8, 9], watch: { focus: "12 / 14" }, verdict: "run", fit: "all",
      scene: {
        n2: { cls: "is-active" },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        e01: { p: 1 },
        e02: { p: 1, from: { p: 0 }, dur: 500 },
      },
    },
    {
      title: { vi: "So sai số trên cùng Test", en: "Compare on the same test set" }, kind: "answer",
      body: { vi: "Actuals là 13 và 13. Hai sai số tuyệt đối của Baseline đều 6, còn của Linear Regression đều 1.", en: "Actuals are 13 and 13. Both baseline absolute errors are 6, and both linear-regression errors are 1." },
      lines: [7, 10], watch: { focus: "MAE 6 vs 1" }, verdict: "ac", fit: "all",
      scene: {
        n3: { cls: "is-good" },
        n4: { o: 0.58 },
        e01: { p: 1 },
        e02: { p: 1 },
        e13: { p: 1, from: { p: 0 }, dur: 500 },
      },
    },
    {
      title: { vi: "Kiểm tra nhóm lỗi lớn", en: "Inspect larger-error groups" }, kind: "recap",
      body: { vi: "Chạy script rồi thêm đơn nhiều món hơn. MAE giữ đơn vị phút, nên có thể dùng để bàn mức sai số chấp nhận được.", en: "Run the script, then add larger orders. MAE stays in minutes, so it can be used to discuss acceptable error." },
      lines: [7, 10], watch: { focus: "Minutes" }, verdict: "ac", fit: "all",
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
  scene.add("n0", { shape: shapes.block({ label: "4 orders", w: 86, h: 40 }), x: 0, y: 0, shadow: true });
  scene.add("n1", { shape: shapes.block({ label: "Median 7", w: 86, h: 40 }), x: -1.65, y: 2.5, shadow: true });
  scene.add("n2", { shape: shapes.block({ label: "12 / 14", w: 77, h: 40 }), x: 1.65, y: 2.5, shadow: true });
  scene.add("n3", { shape: shapes.block({ label: "MAE 6 vs 1", w: 104, h: 40 }), x: -1.65, y: 5, shadow: true });
  scene.add("n4", { shape: shapes.block({ label: "Minutes", w: 77, h: 40 }), x: 1.65, y: 5, shadow: true });
  scene.link("e01", { from: "n0", to: "n1", anchor: "center", arrow: true, bend: 0 });
  scene.link("e02", { from: "n0", to: "n2", anchor: "center", arrow: true, bend: 0 });
  scene.link("e13", { from: "n1", to: "n3", anchor: "center", arrow: true, bend: 0 });
  scene.link("e24", { from: "n2", to: "n4", anchor: "center", arrow: true, bend: 0 });
}

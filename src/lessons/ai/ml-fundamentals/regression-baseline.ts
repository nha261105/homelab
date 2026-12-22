import type { Lesson } from "../../../lib/types";

const draw = (cls = "", delay = 0) => ({ p: 1, from: { p: 0 }, cls, delay, dur: 380 });
const send = (follow: string, delay = 280, cls = "is-active") => ({ follow, at: 0.55, from: { at: 0.15, o: 0 }, o: 1, cls, delay, dur: 420 });

const train = (cls = "") => Object.fromEntries([1, 2, 3, 4].map((i) => [`t${i}`, { cls }]));
// predictions for the two test orders, under the model that made them
const preds = (id: "b" | "l", on: boolean, cls = "is-active", delay = 640) => {
  const [a, b] = id === "b" ? ["7", "7"] : ["12", "14"];
  return { [`${id}5`]: { text: on ? a : "?", cls: on ? cls : "", o: on ? 1 : 0.55, delay }, [`${id}6`]: { text: on ? b : "?", cls: on ? cls : "", o: on ? 1 : 0.55, delay } };
};
const hidden = () => ({ act5: { o: 0 }, act6: { o: 0 }, actual: { o: 0 }, maeB: { text: "MAE ?", w: 0, o: 0 }, maeL: { text: "MAE ?", w: 0, o: 0 } });
const scored = (unit = "") => ({
  act5: { o: 1 }, act6: { o: 1 }, actual: { o: 1 },
  maeB: { text: `MAE 6${unit}`, w: 180, cls: "is-bad", o: 1 }, maeL: { text: `MAE 1${unit}`, w: 30, cls: "is-good", o: 1 },
});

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
  legend: [
    { cls: "acc", label: { vi: "đang xét", en: "in focus" } },
    { cls: "ac", label: { vi: "sai số thấp", en: "low error" } },
    { cls: "wa", label: { vi: "sai số lớn", en: "large error" } },
    { cls: "dim", label: { vi: "chưa chạy", en: "not run yet" } },
  ],
  steps: [
    {
      title: { vi: "Dự đoán phút đóng gói", en: "Predict packing minutes" }, kind: "problem",
      body: { vi: "Dùng số món làm Feature. Bốn đơn Train lần lượt có 1–4 món với thời gian 4, 6, 8, 10 phút.", en: "Use item count as a feature. The four training orders have one through four items and take 4, 6, 8, and 10 minutes." },
      lines: [5, 6], watch: { focus: "4 orders" }, verdict: "run", fit: "all",
      scene: {
        ...train("is-active"), ...preds("b", false), ...preds("l", false), ...hidden(),
        base: { sub: "median = ?", o: 0.58 }, lin: { sub: "y = ?", o: 0.58 }, test: { o: 0.58 }, more: { o: 0 },
      },
    },
    {
      title: { vi: "Dựng Baseline trung vị", en: "Fit the median baseline" }, kind: "concept",
      body: { vi: "Baseline học trung vị 7 phút từ Train và trả 7 cho cả hai đơn mới.", en: "The baseline fits a training median of 7 minutes and predicts 7 for both new orders." },
      lines: [8, 9], watch: { focus: "Median 7" }, verdict: "run", fit: "all",
      scene: {
        ...train(), ...preds("b", true), ...preds("l", false), ...hidden(),
        base: { sub: "median = 7", cls: "is-active", delay: 280 }, lin: { sub: "y = ?", o: 0.58 }, test: { cls: "is-active" }, more: { o: 0 },
        fitB: draw(), qB: draw("", 280), xB: send("qB", 300),
      },
    },
    {
      title: { vi: "Fit đường Linear Regression", en: "Fit linear regression" }, kind: "step",
      body: { vi: "Đường học được tăng 2 phút mỗi món trong dữ liệu này. Dự đoán cho 5 và 6 món là 12 và 14.", en: "The fitted line adds two minutes per item in this dataset. It predicts 12 and 14 for five and six items." },
      lines: [8, 9], watch: { focus: "12 / 14" }, verdict: "run", fit: "all",
      scene: {
        ...train(), ...preds("b", true, "", 0), ...preds("l", true), ...hidden(),
        base: { sub: "median = 7" }, lin: { sub: "y = 2x + 2", cls: "is-active", delay: 280 }, test: { cls: "is-active" }, more: { o: 0 },
        fitB: { p: 1 }, qB: { p: 1 }, fitL: draw(), qL: draw("", 280), xL: send("qL", 300),
      },
    },
    {
      title: { vi: "So sai số trên cùng Test", en: "Compare on the same test set" }, kind: "answer",
      body: { vi: "Actuals là 13 và 13. Hai sai số tuyệt đối của Baseline đều 6, còn của Linear Regression đều 1.", en: "Actuals are 13 and 13. Both baseline absolute errors are 6, and both linear-regression errors are 1." },
      lines: [7, 10], watch: { focus: "MAE 6 vs 1" }, verdict: "ac", fit: "all",
      scene: {
        ...train(), ...preds("b", true, "is-bad", 0), ...preds("l", true, "is-active", 0), ...scored(),
        act5: { o: 1, from: { o: 0 } }, act6: { o: 1, from: { o: 0 } }, actual: { o: 1, from: { o: 0 } },
        maeB: { text: "MAE 6", w: 180, cls: "is-bad", o: 1, from: { w: 0, o: 0 }, delay: 400, dur: 600 },
        maeL: { text: "MAE 1", w: 30, cls: "is-good", o: 1, from: { w: 0, o: 0 }, delay: 640, dur: 500 },
        base: { sub: "median = 7" }, lin: { sub: "y = 2x + 2", cls: "is-good", delay: 700 }, test: {}, more: { o: 0 },
        fitB: { p: 1 }, qB: { p: 1 }, fitL: { p: 1 }, qL: { p: 1 },
      },
    },
    {
      title: { vi: "Kiểm tra nhóm lỗi lớn", en: "Inspect larger-error groups" }, kind: "recap",
      body: { vi: "Chạy script rồi thêm đơn nhiều món hơn. MAE giữ đơn vị phút, nên có thể dùng để bàn mức sai số chấp nhận được.", en: "Run the script, then add larger orders. MAE stays in minutes, so it can be used to discuss acceptable error." },
      lines: [7, 10], watch: { focus: "Minutes" }, verdict: "ac", fit: "all",
      scene: {
        ...train(), ...preds("b", true, "is-bad", 0), ...preds("l", true, "is-active", 0), ...scored(" min"),
        base: { sub: "median = 7" }, lin: { sub: "y = 2x + 2", cls: "is-good" }, test: {},
        more: { o: 1, cls: "is-active", from: { o: 0, z: 1.2 }, ease: "drop", land: true, delay: 300 },
        fitB: { p: 1 }, qB: { p: 1 }, fitL: { p: 1 }, qL: { p: 1 },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("head", { shape: shapes.pill({ text: "train: items → min" }), x: 0, y: -2.4 });
  for (const [i, x] of [[1, -1.8], [2, -0.6], [3, 0.6], [4, 1.8]])
    scene.add(`t${i}`, { shape: shapes.block({ label: `${i}→${2 * i + 2}`, w: 66 }), x, y: 0, shadow: true });
  scene.add("more", { shape: shapes.block({ label: "7→?", w: 66 }), x: 3.2, y: 0, o: 0, shadow: true });
  scene.add("base", { shape: shapes.model({ icon: "gauge", title: "BASELINE", label: "Median", sub: "median = ?", w: 160 }), x: -4.2, y: 5.5, shadow: true });
  scene.add("lin", { shape: shapes.model({ icon: "chart", label: "LinearReg", sub: "y = ?", w: 160 }), x: 4.2, y: 5.5, shadow: true });
  scene.add("test", { shape: shapes.doc({ title: "TEST", label: "x: 5, 6", w: 110 }), x: 0, y: 5.5, shadow: true });
  for (const [id, x, sub] of [["b5", -4.7, "x=5"], ["b6", -3.7, "x=6"], ["l5", 3.7, "x=5"], ["l6", 4.7, "x=6"]])
    scene.add(id, { shape: shapes.block({ label: "?", sub }), x, y: 9, shadow: true });
  scene.add("actual", { shape: shapes.pill({ text: "actual" }), x: 0, y: 6.9, o: 0 });
  scene.add("act5", { shape: shapes.block({ label: "13", sub: "x=5" }), x: -0.5, y: 9, o: 0, shadow: true });
  scene.add("act6", { shape: shapes.block({ label: "13", sub: "x=6" }), x: 0.5, y: 9, o: 0, shadow: true });
  scene.add("maeB", { shape: shapes.bar({ maxW: 180, label: "MAE ?" }), x: -4.2, y: 11.2, w: 0, o: 0 });
  scene.add("maeL", { shape: shapes.bar({ maxW: 180, label: "MAE ?" }), x: 4.2, y: 11.2, w: 0, o: 0 });
  for (const id of ["xB", "xL"]) scene.add(id, { shape: shapes.packet({ text: "5, 6" }), o: 0, at: 0.5 });
  scene.link("fitB", { from: "t1", to: "base", anchor: "center", arrow: true, bend: 0 });
  scene.link("fitL", { from: "t4", to: "lin", anchor: "center", arrow: true, bend: 0 });
  scene.link("qB", { from: "test", to: "base", anchor: "center", arrow: true, bend: 0 });
  scene.link("qL", { from: "test", to: "lin", anchor: "center", arrow: true, bend: 0 });
}

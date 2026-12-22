import type { Lesson } from "../../../lib/types";

// a packet travels along a link and stays in the middle of it
const send = (follow: string, text: string, cls = "is-active", delay = 280) => ({ follow, text, at: 0.55, from: { at: 0.15, o: 0 }, o: 1, cls, delay, dur: 420 });
// an outbound packet that is gone before the next one appears
const pass = (follow: string, text: string) => ({ follow, text, at: 0.95, from: { at: 0.14, o: 1 }, o: 0, cls: "is-active", dur: 300 });
const draw = (cls = "", delay = 0) => ({ p: 1, from: { p: 0 }, cls, delay, dur: 380 });
// the seven fold tiles; the first three calibrate the radius, the last four measure
const CUTS = [28, 35, 42, 49, 56, 63, 70];
const folds = (entry: (i: number) => object) => Object.fromEntries(CUTS.map((c, i) => [`f${c}`, entry(i)]));
const split = (cal: string, test: string, calO = 1) => folds((i) => (i < 3 ? { sub: "cal", cls: cal, o: calO } : { sub: "test", cls: test }));
const maeBars = {
  naive: { x: -3.2 }, model: { x: 3.2, o: 1, text: "fit t<cutoff" },
  mae0: { o: 1, w: 180 }, mae1: { o: 1, w: 35 }, h1: { o: 1 },
};

export const lesson: Lesson = {
  track: "ai", topic: "ai-capstone", slug: "order-demand-forecast",
  title: { vi: "Đồ án Forecast số đơn", en: "Order demand forecasting project" },
  added: "2026-11-29",
  summary: { vi: "Chuỗi giả có 84 ngày, trend và chu kỳ tuần. Tạo dự báo cho bảy Horizon từ cùng một mốc.", en: "The synthetic series covers 84 days, with trend and weekly seasonality. Forecast seven horizons from each origin." },
  level: "hard", minutes: 8, time: "Python", memory: "Seven-Day Backtest",
  goal: { vi: "Báo MAE và Coverage cho từng Horizon.", en: "Report MAE and coverage for every horizon." },
  codeLang: "Python",
  code: [
    "import numpy as np",
    "from sklearn.linear_model import LinearRegression",
    "t=np.arange(84)",
    "orders=80+2*t+np.take([0,4,2,3,6,9,8],t%7)+(t%5-2)",
    "for h in range(1,8):",
    "    records=[]",
    "    for cutoff in (28,35,42,49,56,63,70):",
    "        days=np.arange(7,cutoff-h+1)",
    "        model=LinearRegression().fit(orders[days+h-7,None],orders[days+h])",
    "        base=orders[cutoff+h-7]",
    "        actual=orders[cutoff+h]",
    "        estimate=model.predict([[base]])[0]",
    "        records.append([abs(actual-base),abs(actual-estimate)])",
    "    calibration,test=np.split(np.array(records),[3])",
    "    radius=np.quantile(calibration[:,1],.9,method=\"higher\")",
    "    base_mae,model_mae=test.mean(axis=0)",
    "    print(h,round(base_mae,2),round(model_mae,2),",
    "          round(np.mean(test[:,1]&lt;=radius),2))",
  ],
  watch: [{ key: "focus", label: { vi: "Đang xét", en: "In focus" } }],
  practice: [
    { src: "Hyndman & Athanasopoulos", name: "The forecaster’s toolbox", lv: "★☆☆", url: "https://otexts.com/fpp3/toolbox.html" },
  ],
  sceneOptions: { unit: 62 },
  legend: [
    { cls: "acc", label: { vi: "đang xét / Calibration", en: "in focus / calibration" } },
    { cls: "ac", label: { vi: "sai số thấp hơn", en: "lower error" } },
    { cls: "tle", label: { vi: "mốc so sánh", en: "benchmark" } },
    { cls: "dim", label: { vi: "ngoài lượt đo", en: "not measured" } },
  ],
  entrance: ["data", "f28", "f35", "f42", "f49", "f56", "f63", "f70"],
  steps: [
    {
      title: { vi: "Chốt dữ liệu và Horizon", en: "Set the data and horizon" }, kind: "problem",
      body: { vi: "Chuỗi giả có 84 ngày, trend và chu kỳ tuần. Tạo dự báo cho bảy Horizon từ cùng một mốc.", en: "The synthetic series covers 84 days, with trend and weekly seasonality. Forecast seven horizons from each origin." },
      lines: [3, 4, 5], watch: { focus: "84 days" }, verdict: "run", fit: "all",
      scene: {
        data: { cls: "is-active" }, ...folds(() => ({ sub: "" })),
        fc: { x: 0, o: 1, text: "h = 1…7", cls: "is-active", from: { o: 0, s: 0.7 }, delay: 400, ease: "back" },
      },
    },
    {
      title: { vi: "Dựng Baseline cho cả tuần", en: "Establish a weekly baseline" }, kind: "concept",
      body: { vi: "Với mỗi đích, Baseline lấy giá trị ngày cùng thứ của tuần trước. Mọi Feature có sẵn tại cutoff.", en: "For each target, the baseline uses the matching weekday from the previous week. Features are available at the cutoff." },
      lines: [7, 10, 11], watch: { focus: "Seasonal naive" }, verdict: "run", fit: "all",
      scene: {
        ...folds((i) => ({ sub: "", cls: i === 0 ? "is-active" : "" })),
        lag: { o: 1, cls: "is-active" }, naive: { o: 1, cls: "is-warn" }, fc: { o: 1, text: "day 29: 128" },
        l2n: draw(), n2f: draw("", 320), a: pass("l2n", "128"), b: send("n2f", "128", "is-warn", 420),
      },
    },
    {
      title: { vi: "Fit riêng theo từng Horizon", en: "Fit independently by horizon" }, kind: "step",
      body: { vi: "Linear Regression dùng Lag 7 tại đích. Với mỗi Fold, chỉ fit các đích đã qua. Ba fold đầu dùng Calibration, bốn fold sau để đo.", en: "Linear regression uses lag 7 of the target. In each fold, fit only historical outcomes. The first three folds calibrate and the last four measure." },
      lines: [5, 7, 8, 9, 12, 14], watch: { focus: "Direct h=1–7" }, verdict: "run", fit: "all",
      scene: {
        ...split("is-active", ""),
        lag: { o: 1 }, model: { o: 1, cls: "is-active", text: "fit t<cutoff" }, fc: { o: 1, text: "day 29: 141.6" },
        l2m: draw(), m2f: draw("", 320), a: pass("l2m", "128"), b: send("m2f", "141.6", "is-active", 420),
      },
    },
    {
      title: { vi: "So trên cùng bốn fold cuối", en: "Compare on the same final folds" }, kind: "answer",
      body: { vi: "Code in Horizon, Baseline MAE, model MAE và Coverage thực nghiệm. Nhìn riêng các ngày mà khoảng dự báo không bao phủ.", en: "The script prints horizon, baseline MAE, model MAE, and observed coverage. Inspect the days outside forecast intervals." },
      lines: [13, 15, 16, 17, 18], watch: { focus: "MAE + coverage" }, verdict: "ac", fit: "all",
      scene: {
        ...split("", "is-active", 0.55),
        ...maeBars,
        naive: { x: -3.2, o: 1, cls: "is-warn" }, model: { x: 3.2, o: 1, text: "fit t<cutoff", cls: "is-good" },
        mae0: { o: 1, w: 180, cls: "is-warn", from: { w: 0 }, delay: 300 }, mae1: { o: 1, w: 35, cls: "is-good", from: { w: 0 }, delay: 500 },
        cov: { o: 1, text: "coverage 2/4", cls: "is-warn", delay: 900 },
      },
    },
    {
      title: { vi: "Chốt cách dùng dự báo", en: "Make a forecasting decision" }, kind: "recap",
      body: { vi: "Chạy script rồi thêm 1 tuần bán bất thường. Trong báo cáo, chỉ rõ khi nào Seasonal Naive đáng giữ và vì sao số mẫu chưa đủ để kết luận độ tin cậy.", en: "Run the script and add an unusual sales week. Report when seasonal naive is worth retaining and why the sample is too small for a reliability claim." },
      lines: [14, 15, 17, 18], watch: { focus: "Forecast review" }, verdict: "ac", fit: "all",
      scene: {
        ...split("", "is-warn", 0.55),
        ...maeBars,
        naive: { x: -3.2, o: 1, cls: "is-warn" }, model: { x: 3.2, o: 1, text: "fit t<cutoff" },
        report: { o: 1, cls: "is-active", from: { o: 0, s: 0.7 }, delay: 400, ease: "back" },
        n2r: draw("", 200), m2r: draw("", 200),
        cov: { o: 1, text: "only 4 test folds", cls: "is-warn" },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("data", { shape: shapes.lane({ w: 500, label: "orders[0..83] · trend + weekly" }), x: 0, y: 0 });
  CUTS.forEach((c, i) => scene.add(`f${c}`, { shape: shapes.tile({ icon: "calendar", label: `t=${c}`, sub: "" }), x: (i - 3) * 1.6, y: 2.6, shadow: true }));
  scene.add("lag", { shape: shapes.doc({ title: "LAG 7", label: "day 22: 128" }), x: -4.8, y: 6.7, o: 0, shadow: true });
  scene.add("naive", { shape: shapes.entity({ icon: "retry", title: "NAIVE", label: "copy lag 7" }), x: 0, y: 6.7, o: 0, shadow: true });
  scene.add("model", { shape: shapes.model({ title: "LINREG h=1", label: "fit t<cutoff", w: 180 }), x: 0, y: 6.7, o: 0, shadow: true });
  scene.add("fc", { shape: shapes.doc({ title: "FORECAST", label: "h = 1…7" }), x: 4.8, y: 6.7, o: 0, shadow: true });
  scene.add("report", { shape: shapes.doc({ title: "REPORT", label: "MAE + cover" }), x: 0, y: 6.7, o: 0, shadow: true });
  // h = 1, mean over the four test folds: 13.5 (naive) vs 2.6 (model), 1 px = 0.075 orders
  scene.add("mae0", { shape: shapes.bar({ maxW: 180, label: "MAE 13.5" }), x: -3.2, y: 8.8, w: 180, o: 0 });
  scene.add("mae1", { shape: shapes.bar({ maxW: 180, label: "MAE 2.6" }), x: 3.2, y: 8.8, w: 35, o: 0 });
  scene.add("h1", { shape: shapes.pill({ text: "h = 1" }), x: 0, y: 8.8, o: 0 });
  scene.add("cov", { shape: shapes.pill({ text: "coverage 2/4" }), x: 0, y: 10, o: 0 });
  for (const id of ["a", "b"]) scene.add(id, { shape: shapes.packet({ text: "128" }), o: 0, at: 0.5 });
  scene.link("l2n", { from: "lag", to: "naive", anchor: "center", arrow: true, bend: 0 });
  scene.link("n2f", { from: "naive", to: "fc", anchor: "center", arrow: true, bend: 0 });
  scene.link("l2m", { from: "lag", to: "model", anchor: "center", arrow: true, bend: 0 });
  scene.link("m2f", { from: "model", to: "fc", anchor: "center", arrow: true, bend: 0 });
  scene.link("n2r", { from: "naive", to: "report", anchor: "center", arrow: true, bend: 0 });
  scene.link("m2r", { from: "model", to: "report", anchor: "center", arrow: true, bend: 0 });
}

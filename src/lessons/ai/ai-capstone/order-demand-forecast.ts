import type { Lesson } from "../../../lib/types";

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
  steps: [
    {
      title: { vi: "Chốt dữ liệu và Horizon", en: "Set the data and horizon" }, kind: "problem",
      body: { vi: "Chuỗi giả có 84 ngày, trend và chu kỳ tuần. Tạo dự báo cho bảy Horizon từ cùng một mốc.", en: "The synthetic series covers 84 days, with trend and weekly seasonality. Forecast seven horizons from each origin." },
      lines: [3, 4, 5], watch: { focus: "84 days" }, verdict: "run", fit: "all",
      scene: {
        n0: { cls: "is-active" },
        n1: { o: 0.58 },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
      },
    },
    {
      title: { vi: "Dựng Baseline cho cả tuần", en: "Establish a weekly baseline" }, kind: "concept",
      body: { vi: "Với mỗi đích, Baseline lấy giá trị ngày cùng thứ của tuần trước. Mọi Feature có sẵn tại cutoff.", en: "For each target, the baseline uses the matching weekday from the previous week. Features are available at the cutoff." },
      lines: [7, 10, 11], watch: { focus: "Seasonal naive" }, verdict: "run", fit: "all",
      scene: {
        n1: { cls: "is-active" },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        e01: { p: 1, from: { p: 0 }, dur: 500 },
      },
    },
    {
      title: { vi: "Fit riêng theo từng Horizon", en: "Fit independently by horizon" }, kind: "step",
      body: { vi: "Linear Regression dùng Lag 7 tại đích. Với mỗi Fold, chỉ fit các đích đã qua. Ba fold đầu dùng Calibration, bốn fold sau để đo.", en: "Linear regression uses lag 7 of the target. In each fold, fit only historical outcomes. The first three folds calibrate and the last four measure." },
      lines: [5, 7, 8, 9, 12, 14], watch: { focus: "Direct h=1–7" }, verdict: "run", fit: "all",
      scene: {
        n2: { cls: "is-active" },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        e01: { p: 1 },
        e02: { p: 1, from: { p: 0 }, dur: 500 },
      },
    },
    {
      title: { vi: "So trên cùng bốn fold cuối", en: "Compare on the same final folds" }, kind: "answer",
      body: { vi: "Code in Horizon, Baseline MAE, model MAE và Coverage thực nghiệm. Nhìn riêng các ngày mà khoảng dự báo không bao phủ.", en: "The script prints horizon, baseline MAE, model MAE, and observed coverage. Inspect the days outside forecast intervals." },
      lines: [13, 15, 16, 17, 18], watch: { focus: "MAE + coverage" }, verdict: "ac", fit: "all",
      scene: {
        n3: { cls: "is-good" },
        n4: { o: 0.58 },
        e01: { p: 1 },
        e02: { p: 1 },
        e13: { p: 1, from: { p: 0 }, dur: 500 },
      },
    },
    {
      title: { vi: "Chốt cách dùng dự báo", en: "Make a forecasting decision" }, kind: "recap",
      body: { vi: "Chạy script rồi thêm 1 tuần bán bất thường. Trong báo cáo, chỉ rõ khi nào Seasonal Naive đáng giữ và vì sao số mẫu chưa đủ để kết luận độ tin cậy.", en: "Run the script and add an unusual sales week. Report when seasonal naive is worth retaining and why the sample is too small for a reliability claim." },
      lines: [14, 15, 17, 18], watch: { focus: "Forecast review" }, verdict: "ac", fit: "all",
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
  scene.add("n0", { shape: shapes.block({ label: "84 days", w: 77, h: 40 }), x: 0, y: 0, shadow: true });
  scene.add("n1", { shape: shapes.block({ label: "Seasonal naive", w: 140, h: 40 }), x: -1.65, y: 2.5, shadow: true });
  scene.add("n2", { shape: shapes.block({ label: "Direct h=1–7", w: 122, h: 40 }), x: 1.65, y: 2.5, shadow: true });
  scene.add("n3", { shape: shapes.block({ label: "MAE + coverage", w: 140, h: 40 }), x: -1.65, y: 5, shadow: true });
  scene.add("n4", { shape: shapes.block({ label: "Forecast review", w: 149, h: 40 }), x: 1.65, y: 5, shadow: true });
  scene.link("e01", { from: "n0", to: "n1", anchor: "center", arrow: true, bend: 0 });
  scene.link("e02", { from: "n0", to: "n2", anchor: "center", arrow: true, bend: 0 });
  scene.link("e13", { from: "n1", to: "n3", anchor: "center", arrow: true, bend: 0 });
  scene.link("e24", { from: "n2", to: "n4", anchor: "center", arrow: true, bend: 0 });
}

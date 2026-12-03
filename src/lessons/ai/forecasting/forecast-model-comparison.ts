import type { Lesson } from "../../../lib/types";

export const lesson: Lesson = {
  track: "ai", topic: "forecasting", slug: "forecast-model-comparison",
  title: { vi: "So model Lag Features với Seasonal Naive", en: "Comparing a lag-feature model with seasonal naive" },
  added: "2026-11-29",
  summary: { vi: "Dữ liệu tăng 2 đơn mỗi ngày và có mô hình theo thứ. Ta so Baseline và model trên ba mốc giống nhau.", en: "The fixture increases by two orders per day and has weekday effects. Compare the baseline and model at the same three origins." },
  level: "basic", minutes: 8, time: "Python", memory: "Direct Lag Model",
  goal: { vi: "Theo dõi MAE 14 vs 0.", en: "Follow MAE 14 vs 0." },
  codeLang: "Python",
  code: [
    "import numpy as np",
    "from sklearn.linear_model import LinearRegression",
    "t = np.arange(40)",
    "y = 80 + 2*t + np.take([0,4,2,3,6,9,8], t % 7)",
    "for horizon in (1,2):",
    "    errors=[]",
    "    for cutoff in (25,30,35):",
    "        past=np.arange(7,cutoff-horizon+1)",
    "        lag=past+horizon-7",
    "        model=LinearRegression().fit(y[lag,None], y[past+horizon])",
    "        base=y[cutoff+horizon-7]",
    "        actual=y[cutoff+horizon]",
    "        pred=model.predict([[base]])[0]",
    "        errors.append((abs(actual-base),abs(actual-pred)))",
    "    print(horizon, np.mean(errors,axis=0).round(2).tolist())",
  ],
  watch: [{ key: "focus", label: { vi: "Đang đo", en: "Measured" } }],
  practice: [
    { src: "Hyndman & Athanasopoulos", name: "The forecaster’s toolbox", lv: "★☆☆", url: "https://otexts.com/fpp3/toolbox.html" },
  ],
  sceneOptions: { unit: 62 },
  steps: [
    {
      title: { vi: "Tạo giả định có thể kiểm tra", en: "Use an interpretable fixture" }, kind: "problem",
      body: { vi: "Dữ liệu tăng 2 đơn mỗi ngày và có mô hình theo thứ. Ta so Baseline và model trên ba mốc giống nhau.", en: "The fixture increases by two orders per day and has weekday effects. Compare the baseline and model at the same three origins." },
      lines: [3, 4], watch: { focus: "Trend + weekly" }, verdict: "run", fit: "all",
      scene: {
        n0: { text: "3", cls: "is-active" },
        n1: { text: "—", cls: "is-active" },
        n2: { text: "—", cls: "is-active" },
        n3: { text: "—", cls: "is-active" },
        n4: { text: "3", cls: "is-active" },
        n5: { text: "orders", cls: "is-active" },
      },
    },
    {
      title: { vi: "Lấy mốc cùng thứ", en: "Use the same weekday baseline" }, kind: "concept",
      body: { vi: "Dự báo bằng đúng ngày tuần trước nên bỏ lỡ mức tăng 14 đơn của mỗi tuần.", en: "Forecasting from the same day of the previous week misses the 14-order weekly trend." },
      lines: [11], watch: { focus: "Seasonal lag" }, verdict: "run", fit: "all",
      scene: {
        n0: { text: "25/30/35", cls: "is-active" },
        n1: { text: "Naive", cls: "is-active" },
        n2: { text: "14", cls: "is-active" },
        n3: { text: "14", cls: "is-active" },
        n4: { text: "3", cls: "" },
        n5: { text: "orders", cls: "" },
      },
    },
    {
      title: { vi: "Fit theo từng Horizon", en: "Fit separately by horizon" }, kind: "step",
      body: { vi: "Với Horizon 1 và 2, học quan hệ từ Lag 7 tới đích. Dữ liệu Train chỉ gồm đích quan sát được tới cutoff.", en: "For horizons one and two, fit from lag 7 to the target. Training uses only targets already observed by the cutoff." },
      lines: [5, 8, 9, 10], watch: { focus: "Direct model" }, verdict: "run", fit: "all",
      scene: {
        n0: { text: "25/30/35", cls: "" },
        n1: { text: "Linear", cls: "is-active" },
        n2: { text: "—", cls: "is-active" },
        n3: { text: "—", cls: "is-active" },
        n4: { text: "3", cls: "" },
        n5: { text: "orders", cls: "" },
      },
    },
    {
      title: { vi: "So sai số theo Horizon", en: "Compare error by horizon" }, kind: "answer",
      body: { vi: "Hai Horizon đều có MAE 14 cho Seasonal Naive và 0 sau làm tròn cho Linear Regression trên dữ liệu đúng dạng giả định.", en: "Both horizons yield MAE 14 for seasonal naive and 0 after rounding for linear regression on this deliberately regular data." },
      lines: [12, 13, 14, 15], watch: { focus: "MAE 14 vs 0" }, verdict: "ac", fit: "all",
      scene: {
        n0: { text: "25/30/35", cls: "" },
        n1: { text: "Linear", cls: "" },
        n2: { text: "0", cls: "is-good" },
        n3: { text: "0", cls: "is-good" },
        n4: { text: "3", cls: "" },
        n5: { text: "orders", cls: "" },
      },
    },
    {
      title: { vi: "Thử tình huống khó hơn", en: "Try a harder pattern" }, kind: "recap",
      body: { vi: "Thêm thay đổi nhu cầu ở cuối chuỗi rồi chạy lại. Chọn model bằng Backtesting trên dữ liệu đại diện.", en: "Add a late demand shift and rerun. Choose the model by backtesting on representative data." },
      lines: [4, 7, 15], watch: { focus: "Real folds" }, verdict: "ac", fit: "all",
      scene: {
        n0: { text: "25/30/35", cls: "" },
        n1: { text: "Linear", cls: "" },
        n2: { text: "0", cls: "" },
        n3: { text: "0", cls: "" },
        n4: { text: "3", cls: "is-active" },
        n5: { text: "orders", cls: "" },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("n0", { shape: shapes.block({ label: "3", sub: "origins", w: 92, h: 40 }), x: -1.63, y: 0.0, shadow: true });
  scene.add("n1", { shape: shapes.block({ label: "—", sub: "method", w: 92, h: 40 }), x: 0.0, y: 0.0, shadow: true });
  scene.add("n2", { shape: shapes.block({ label: "—", sub: "H1 MAE", w: 92, h: 40 }), x: 1.63, y: 0.0, shadow: true });
  scene.add("n3", { shape: shapes.block({ label: "—", sub: "H2 MAE", w: 92, h: 40 }), x: -1.63, y: 3.13, shadow: true });
  scene.add("n4", { shape: shapes.block({ label: "3", sub: "folds", w: 92, h: 40 }), x: 0.0, y: 3.13, shadow: true });
  scene.add("n5", { shape: shapes.block({ label: "orders", sub: "unit", w: 92, h: 40 }), x: 1.63, y: 3.13, shadow: true });
}

import type { Lesson } from "../../../lib/types";

// a packet travels along a link and stays in the middle of it
const send = (follow: string, text: string, cls = "is-active", delay = 280) => ({ follow, text, at: 0.55, from: { at: 0.15, o: 0 }, o: 1, cls, delay, dur: 420 });
const draw = (cls = "", delay = 0) => ({ p: 1, from: { p: 0 }, cls, delay, dur: 380 });
const origin = (cls = "", o = 1) => ({ cls, o });
const mae = (text: string, w: number, cls = "") => ({ text, w, cls });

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
  legend: [
    { cls: "acc", label: { vi: "đang đo", en: "being measured" } },
    { cls: "wa", label: { vi: "lệch 14 đơn", en: "off by 14 orders" } },
    { cls: "ac", label: { vi: "khớp Actual", en: "matches actual" } },
  ],
  steps: [
    {
      title: { vi: "Tạo giả định có thể kiểm tra", en: "Use an interpretable fixture" }, kind: "problem",
      body: { vi: "Dữ liệu tăng 2 đơn mỗi ngày và có mô hình theo thứ. Ta so Baseline và model trên ba mốc giống nhau.", en: "The fixture increases by two orders per day and has weekday effects. Compare the baseline and model at the same three origins." },
      lines: [3, 4], watch: { focus: "Trend + weekly" }, verdict: "run", fit: "all",
      scene: {
        t25: origin("is-active"), t30: origin("is-active"), t35: origin("is-active"),
        data: { text: "80 + 2t + wd", cls: "is-active" }, naive: { text: "y[t−7]" }, model: { text: "y[t−7] → y[t]", sub: "" }, actual: { text: "y[t+h]", o: 0.55 },
        mn: mae("naive MAE ?", 0), ml: mae("linear MAE ?", 0),
      },
    },
    {
      title: { vi: "Lấy mốc cùng thứ", en: "Use the same weekday baseline" }, kind: "concept",
      body: { vi: "Dự báo bằng đúng ngày tuần trước nên bỏ lỡ mức tăng 14 đơn của mỗi tuần.", en: "Forecasting from the same day of the previous week misses the 14-order weekly trend." },
      lines: [11], watch: { focus: "Seasonal lag" }, verdict: "run", fit: "all",
      scene: {
        t25: origin("", 0.55), t30: origin("", 0.55), t35: origin("is-active"),
        data: { text: "y[29] = 142" }, naive: { text: "copy y[t−7]", cls: "is-warn", delay: 640 }, model: { text: "y[t−7] → y[t]", sub: "", o: 0.55 }, actual: { text: "y[36] = 156", cls: "is-active" },
        d2n: draw(), lagN: send("d2n", "142"), n2a: draw("v-lt", 500), predN: send("n2a", "142", "is-warn", 640),
        mn: { ...mae("naive h1 14 · h2 14", 220, "is-warn"), from: { w: 0 }, delay: 900 }, ml: mae("linear MAE ?", 0),
      },
    },
    {
      title: { vi: "Fit theo từng Horizon", en: "Fit separately by horizon" }, kind: "step",
      body: { vi: "Với Horizon 1 và 2, học quan hệ từ Lag 7 tới đích. Dữ liệu Train chỉ gồm đích quan sát được tới cutoff.", en: "For horizons one and two, fit from lag 7 to the target. Training uses only targets already observed by the cutoff." },
      lines: [5, 8, 9, 10], watch: { focus: "Direct model" }, verdict: "run", fit: "all",
      scene: {
        t25: origin("is-active"), t30: origin("is-active"), t35: origin("is-active"),
        data: { text: "y ≤ cutoff", cls: "is-active" }, naive: { text: "copy y[t−7]", o: 0.55 }, model: { text: "y[t−7] → y[t]", sub: "fit h=1 · h=2", cls: "is-active", delay: 640 }, actual: { text: "unseen", o: 0.55 },
        d2m: draw(), train: send("d2m", "pairs"),
        mn: mae("naive h1 14 · h2 14", 220, "is-warn"), ml: mae("linear MAE ?", 0),
      },
    },
    {
      title: { vi: "So sai số theo Horizon", en: "Compare error by horizon" }, kind: "answer",
      body: { vi: "Hai Horizon đều có MAE 14 cho Seasonal Naive và 0 sau làm tròn cho Linear Regression trên dữ liệu đúng dạng giả định.", en: "Both horizons yield MAE 14 for seasonal naive and 0 after rounding for linear regression on this deliberately regular data." },
      lines: [12, 13, 14, 15], watch: { focus: "MAE 14 vs 0" }, verdict: "ac", fit: "all",
      scene: {
        t25: origin(), t30: origin(), t35: origin("is-active"),
        data: { text: "y[29] = 142" }, naive: { text: "copy y[t−7]", cls: "is-warn" }, model: { text: "y[t−7] → y[t]", sub: "fit h=1 · h=2", cls: "is-good", delay: 640 }, actual: { text: "y[36] = 156", cls: "is-active" },
        d2n: { p: 1 }, n2a: { p: 1, cls: "v-lt" }, predN: { follow: "n2a", text: "142", at: 0.55, o: 1, cls: "is-warn" },
        d2m: draw(), lagM: send("d2m", "142"), m2a: draw("v-eq", 500), predM: send("m2a", "156", "is-good", 640),
        mn: mae("naive h1 14 · h2 14", 220, "is-warn"), ml: { ...mae("linear h1 0 · h2 0", 4, "is-good"), delay: 900 },
      },
    },
    {
      title: { vi: "Thử tình huống khó hơn", en: "Try a harder pattern" }, kind: "recap",
      body: { vi: "Thêm thay đổi nhu cầu ở cuối chuỗi rồi chạy lại. Chọn model bằng Backtesting trên dữ liệu đại diện.", en: "Add a late demand shift and rerun. Choose the model by backtesting on representative data." },
      lines: [4, 7, 15], watch: { focus: "Real folds" }, verdict: "ac", fit: "all",
      scene: {
        t25: origin("is-active"), t30: origin("is-active"), t35: origin("is-active"),
        data: { text: "+ late shift", cls: "is-warn", fx: "shake" }, naive: { text: "copy y[t−7]" }, model: { text: "y[t−7] → y[t]", sub: "rerun", cls: "is-active" }, actual: { text: "new actual", cls: "is-active" },
        d2n: { p: 1 }, d2m: { p: 1 }, n2a: draw("", 280), m2a: draw("", 280),
        mn: mae("naive MAE ?", 0), ml: mae("linear MAE ?", 0),
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  // the three cutoffs that both methods are scored at
  for (const [id, t, x] of [["t25", "t=25", -6.3], ["t30", "t=30", -5], ["t35", "t=35", -3.7]])
    scene.add(id, { shape: shapes.tile({ icon: "calendar", label: t }), x, y: -1.5, shadow: true });
  scene.add("data", { shape: shapes.db({ title: "ORDERS", label: "80 + 2t + wd" }), x: -5, y: 3, shadow: true });
  scene.add("naive", { shape: shapes.entity({ icon: "calendar", title: "SEASONAL NAIVE", label: "y[t−7]", w: 176 }), x: 0, y: 0, shadow: true });
  scene.add("model", { shape: shapes.model({ title: "LINEAR MODEL", label: "y[t−7] → y[t]", sub: "", w: 182 }), x: 0, y: 5.5, shadow: true });
  scene.add("actual", { shape: shapes.entity({ icon: "eval", title: "ACTUAL", label: "y[t+h]", w: 168 }), x: 5, y: 3, shadow: true });
  scene.add("mn", { shape: shapes.bar({ maxW: 220, label: "naive MAE ?" }), x: -2.1, y: 9, w: 0 });
  scene.add("ml", { shape: shapes.bar({ maxW: 220, label: "linear MAE ?" }), x: 2.1, y: 9, w: 0 });
  for (const [a, from, to] of [["d2n", "data", "naive"], ["d2m", "data", "model"], ["n2a", "naive", "actual"], ["m2a", "model", "actual"]])
    scene.link(a, { from, to, anchor: "center", arrow: true, bend: 0 });
  for (const id of ["lagN", "lagM", "train", "predN", "predM"])
    scene.add(id, { shape: shapes.packet({ text: "142" }), o: 0, at: 0.5 });
}

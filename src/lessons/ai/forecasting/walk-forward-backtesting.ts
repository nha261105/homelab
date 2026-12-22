import type { Lesson } from "../../../lib/types";

// one row per fold, one cell per day: blue = train, yellow = validation, faded = not seen yet
const DAYS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
const fold = (k: number, end: number, o = 1) => Object.fromEntries(DAYS.map((d) => [`f${k}d${d}`,
  d <= end ? { cls: "is-active", o } : d <= end + 2 ? { cls: "is-warn", o } : { cls: "is-out", o: 0.5 }]));
const hide = (k: number) => Object.fromEntries(DAYS.map((d) => [`f${k}d${d}`, { o: 0 }]));
const label = (k: number, o = 1) => ({ [`l${k}`]: { o } });
// the newest fold's cells appear left to right
const enter = (k: number, end: number) => Object.fromEntries(Object.entries(fold(k, end)).map(([id, v], i) =>
  [id, { ...v, from: { o: 0 }, delay: i * 50, dur: 300 }]));
const rowY = [0, 2.3, 4.6];
const model = (k: number, text: string, sub: string, cls = "is-active") => ({ text, sub, cls, o: 1, y: rowY[k - 1] + 0.6, dur: 550 });

export const lesson: Lesson = {
  track: "ai", topic: "forecasting", slug: "walk-forward-backtesting",
  title: { vi: "Walk-forward Backtesting", en: "Walk-forward backtesting" },
  added: "2026-11-29",
  summary: { vi: "Dữ liệu thẳng theo ngày 1–12, dùng ba fold và mỗi Validation có hai ngày.", en: "Data is ordered for days 1–12, with three folds and two days in each validation window." },
  level: "basic", minutes: 8, time: "Python", memory: "TimeSeriesSplit",
  goal: { vi: "Theo dõi 10 → 11–12.", en: "Follow 10 → 11–12." },
  codeLang: "Python",
  code: [
    "from sklearn.model_selection import TimeSeriesSplit",
    "days = list(range(1,13))",
    "cv = TimeSeriesSplit(n_splits=3, test_size=2)",
    "for train, valid in cv.split(days):",
    "    end = days[train[-1]]",
    "    window = [days[i] for i in valid]",
    "    assert end &lt; window[0]",
    "    print(end, window)",
  ],
  watch: [{ key: "focus", label: { vi: "Đang đo", en: "Measured" } }],
  practice: [
    { src: "scikit-learn", name: "TimeSeriesSplit", lv: "★☆☆", url: "https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.TimeSeriesSplit.html" },
  ],
  sceneOptions: { unit: 62 },
  legend: [
    { cls: "acc", label: { vi: "Train (quá khứ)", en: "train (past)" } },
    { cls: "wa", label: { vi: "Validation", en: "validation" } },
    { cls: "dim", label: { vi: "chưa được thấy", en: "not seen" } },
  ],
  steps: [
    {
      title: { vi: "Đặt ba cửa sổ kiểm tra", en: "Set three evaluation windows" }, kind: "problem",
      body: { vi: "Dữ liệu thẳng theo ngày 1–12, dùng ba fold và mỗi Validation có hai ngày.", en: "Data is ordered for days 1–12, with three folds and two days in each validation window." },
      lines: [1], watch: { focus: "12 days" }, verdict: "run", fit: "all",
      scene: {
        ...Object.fromEntries(DAYS.map((d) => [`s${d}`, { cls: "is-active", from: { o: 0 }, delay: d * 50 }])),
        ...hide(1), ...hide(2), ...hide(3), ...label(1, 0), ...label(2, 0), ...label(3, 0), f3d10: { text: "10", o: 0 },
        model: { text: "3 folds", sub: "test_size = 2", o: 1, y: rowY[0] + 0.6 },
      },
    },
    {
      title: { vi: "Fold đầu chỉ nhìn quá khứ", en: "Use only past data in fold one" }, kind: "concept",
      body: { vi: "Đến ngày 6, model nhìn ngày 1–6. Validation là ngày 7–8.", en: "At day 6 the model sees days 1–6. Validation covers days 7–8." },
      lines: [3], watch: { focus: "6 → 7–8" }, verdict: "run", fit: "all",
      scene: {
        ...enter(1, 6), ...hide(2), ...hide(3), ...label(1), ...label(2, 0), ...label(3, 0), f3d10: { text: "10", o: 0 },
        model: { ...model(1, "fit 1–6", "predict 7–8"), delay: 600 },
      },
    },
    {
      title: { vi: "Mở rộng cửa sổ Train", en: "Expand the training window" }, kind: "step",
      body: { vi: "Dời mốc tới ngày 8. Lúc này 7–8 đã qua, nên nằm trong Train cho Validation 9–10.", en: "Move the origin to day 8. Days 7–8 are now historical, so training can include them when validating on 9–10." },
      lines: [5], watch: { focus: "8 → 9–10" }, verdict: "run", fit: "all",
      scene: {
        ...fold(1, 6, 0.6), ...enter(2, 8), ...hide(3), ...label(1), ...label(2), ...label(3, 0), f3d10: { text: "10", o: 0 },
        model: model(2, "fit 1–8", "predict 9–10"),
      },
    },
    {
      title: { vi: "Thực hiện fold cuối", en: "Evaluate the final fold" }, kind: "answer",
      body: { vi: "Fold 3 train đến 10 và kiểm tra 11–12. Assertion xác nhận ngày Train cuối đứng trước Validation đầu.", en: "Fold three trains through day 10 and evaluates 11–12. The assertion checks the training end precedes validation." },
      lines: [6], watch: { focus: "10 → 11–12" }, verdict: "ac", fit: "all",
      scene: {
        ...fold(1, 6, 0.6), ...fold(2, 8, 0.6), ...enter(3, 10), ...label(1), ...label(2), ...label(3), f3d10: { text: "10", cls: "is-active", o: 1, from: { o: 0 }, delay: 450 },
        model: model(3, "fit 1–10", "predict 11–12"),
      },
    },
    {
      title: { vi: "Mô phỏng cách dự báo thật", en: "Match the real forecast schedule" }, kind: "recap",
      body: { vi: "Đổi test_size hoặc thêm gap khi dữ liệu có độ trễ. Fit tiền xử lý và model riêng trong từng fold.", en: "Change test_size or add a gap for delayed observations. Refit preprocessing and the model within every fold." },
      lines: [8], watch: { focus: "Horizon + gap" }, verdict: "ac", fit: "all",
      scene: {
        ...fold(1, 6, 0.6), ...fold(2, 8, 0.6), ...fold(3, 10), ...label(1), ...label(2), ...label(3),
        f3d10: { text: "gap", cls: "is-out", o: 1, delay: 300, fx: "shake" },
        model: model(3, "refit 1–9", "gap = 1 day"),
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  const dayX = (d: number) => (-280 + (d - 1) * 43) / 62;
  const cell = (id: string, d: number, y: number, o: number) =>
    scene.add(id, { shape: shapes.block({ label: String(d), w: 38, h: 30, depth: 4 }), x: dayX(d), y, o });
  scene.add("ls", { shape: shapes.pill({ text: "days" }), x: -5.65, y: -2.3 });
  for (let d = 1; d <= 12; d++) cell(`s${d}`, d, -2.3, 1);
  rowY.forEach((y, i) => {
    scene.add(`l${i + 1}`, { shape: shapes.pill({ text: `fold ${i + 1}` }), x: -5.65, y, o: 0 });
    for (let d = 1; d <= 12; d++) cell(`f${i + 1}d${d}`, d, y, 0);
  });
  // the model is refitted beside each fold in turn
  scene.add("model", { shape: shapes.model({ label: "3 folds", sub: "test_size = 2", w: 150 }), x: 5.2, y: 0.6, shadow: true });
}

import type { Lesson } from "../../../lib/types";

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
  steps: [
    {
      title: { vi: "Đặt ba cửa sổ kiểm tra", en: "Set three evaluation windows" }, kind: "problem",
      body: { vi: "Dữ liệu thẳng theo ngày 1–12, dùng ba fold và mỗi Validation có hai ngày.", en: "Data is ordered for days 1–12, with three folds and two days in each validation window." },
      lines: [1], watch: { focus: "12 days" }, verdict: "run", fit: "all",
      scene: {
        n0: { cls: "is-active" },
        n1: { o: 0.58 },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
      },
    },
    {
      title: { vi: "Fold đầu chỉ nhìn quá khứ", en: "Use only past data in fold one" }, kind: "concept",
      body: { vi: "Đến ngày 6, model nhìn ngày 1–6. Validation là ngày 7–8.", en: "At day 6 the model sees days 1–6. Validation covers days 7–8." },
      lines: [3], watch: { focus: "6 → 7–8" }, verdict: "run", fit: "all",
      scene: {
        n1: { cls: "is-active" },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        e01: { p: 1, from: { p: 0 }, dur: 500 },
      },
    },
    {
      title: { vi: "Mở rộng cửa sổ Train", en: "Expand the training window" }, kind: "step",
      body: { vi: "Dời mốc tới ngày 8. Lúc này 7–8 đã qua, nên nằm trong Train cho Validation 9–10.", en: "Move the origin to day 8. Days 7–8 are now historical, so training can include them when validating on 9–10." },
      lines: [5], watch: { focus: "8 → 9–10" }, verdict: "run", fit: "all",
      scene: {
        n2: { cls: "is-active" },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        e01: { p: 1 },
        e12: { p: 1, from: { p: 0 }, dur: 500 },
      },
    },
    {
      title: { vi: "Thực hiện fold cuối", en: "Evaluate the final fold" }, kind: "answer",
      body: { vi: "Fold 3 train đến 10 và kiểm tra 11–12. Assertion xác nhận ngày Train cuối đứng trước Validation đầu.", en: "Fold three trains through day 10 and evaluates 11–12. The assertion checks the training end precedes validation." },
      lines: [6], watch: { focus: "10 → 11–12" }, verdict: "ac", fit: "all",
      scene: {
        n3: { cls: "is-good" },
        n4: { o: 0.58 },
        e01: { p: 1 },
        e12: { p: 1 },
        e23: { p: 1, from: { p: 0 }, dur: 500 },
      },
    },
    {
      title: { vi: "Mô phỏng cách dự báo thật", en: "Match the real forecast schedule" }, kind: "recap",
      body: { vi: "Đổi test_size hoặc thêm gap khi dữ liệu có độ trễ. Fit tiền xử lý và model riêng trong từng fold.", en: "Change test_size or add a gap for delayed observations. Refit preprocessing and the model within every fold." },
      lines: [8], watch: { focus: "Horizon + gap" }, verdict: "ac", fit: "all",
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
  scene.add("n0", { shape: shapes.block({ label: "12 days", w: 77, h: 40 }), x: -1.65, y: 0, shadow: true });
  scene.add("n1", { shape: shapes.block({ label: "6 → 7–8", w: 77, h: 40 }), x: 1.65, y: 0, shadow: true });
  scene.add("n2", { shape: shapes.block({ label: "8 → 9–10", w: 86, h: 40 }), x: 1.65, y: 2.5, shadow: true });
  scene.add("n3", { shape: shapes.block({ label: "10 → 11–12", w: 104, h: 40 }), x: -1.65, y: 2.5, shadow: true });
  scene.add("n4", { shape: shapes.block({ label: "Horizon + gap", w: 131, h: 40 }), x: 0, y: 5, shadow: true });
  scene.link("e01", { from: "n0", to: "n1", anchor: "center", arrow: true, bend: 0 });
  scene.link("e12", { from: "n1", to: "n2", anchor: "center", arrow: true, bend: 0 });
  scene.link("e23", { from: "n2", to: "n3", anchor: "center", arrow: true, bend: 0 });
  scene.link("e34", { from: "n3", to: "n4", anchor: "center", arrow: true, bend: 0 });
}

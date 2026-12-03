import type { Lesson } from "../../../lib/types";

export const lesson: Lesson = {
  track: "ai", topic: "time-series", slug: "naive-and-seasonal-naive",
  title: { vi: "Naive và Seasonal Naive Baseline", en: "Naive and seasonal naive baselines" },
  added: "2026-11-29",
  summary: { vi: "Tuần trước có số đơn lần lượt 50, 55, 60, 65, 70, 80, 90. Dự báo ba ngày tiếp theo từ một mốc cố định.", en: "Last week recorded 50, 55, 60, 65, 70, 80, and 90 orders. Forecast the next three days from one fixed origin." },
  level: "basic", minutes: 8, time: "Python", memory: "Weekly Baselines",
  goal: { vi: "Theo dõi MAE 34.67 / 1.67.", en: "Follow MAE 34.67 / 1.67." },
  codeLang: "Python",
  code: [
    "from statistics import mean",
    "last_week = [50,55,60,65,70,80,90]",
    "actual = [52,53,61]",
    "naive = [last_week[-1]] * len(actual)",
    "seasonal = last_week[:len(actual)]",
    "def mae(pred):",
    "    return mean(abs(a-p) for a,p in zip(actual,pred))",
    "for name,pred in [(\"naive\",naive),(\"seasonal\",seasonal)]:",
    "    print(name,pred,round(mae(pred),2))",
    "assert mae(seasonal) &lt; mae(naive)",
  ],
  watch: [{ key: "focus", label: { vi: "Mốc thời gian", en: "Time point" } }],
  practice: [
    { src: "Hyndman & Athanasopoulos", name: "The forecaster’s toolbox", lv: "★☆☆", url: "https://otexts.com/fpp3/toolbox.html" },
  ],
  sceneOptions: { unit: 62 },
  steps: [
    {
      title: { vi: "Dự báo từ cuối Chủ nhật", en: "Forecast from Sunday night" }, kind: "problem",
      body: { vi: "Tuần trước có số đơn lần lượt 50, 55, 60, 65, 70, 80, 90. Dự báo ba ngày tiếp theo từ một mốc cố định.", en: "Last week recorded 50, 55, 60, 65, 70, 80, and 90 orders. Forecast the next three days from one fixed origin." },
      lines: [1], watch: { focus: "Weekly cycle" }, verdict: "run", fit: "all",
      scene: {
        n0: { cls: "is-active" },
        n1: { o: 0.58 },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
      },
    },
    {
      title: { vi: "Lặp giá trị mới nhất", en: "Repeat the latest observation" }, kind: "concept",
      body: { vi: "Naive dự báo 90 cho thứ Hai, Ba và Tư vì Chủ nhật là ngày mới nhất đã biết.", en: "Naive predicts 90 for Monday, Tuesday, and Wednesday because Sunday is the newest available value." },
      lines: [3], watch: { focus: "Naive 90" }, verdict: "run", fit: "all",
      scene: {
        n1: { cls: "is-active" },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        e01: { p: 1, from: { p: 0 }, dur: 500 },
      },
    },
    {
      title: { vi: "Lấy ngày tương ứng tuần trước", en: "Use the matching weekday" }, kind: "step",
      body: { vi: "Seasonal Naive lấy 50, 55, 60 từ đúng thứ Hai, Ba và Tư tuần trước.", en: "Seasonal naive uses 50, 55, and 60 from the matching weekdays last week." },
      lines: [5], watch: { focus: "Seasonal Naive" }, verdict: "run", fit: "all",
      scene: {
        n2: { cls: "is-active" },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        e01: { p: 1 },
        e02: { p: 1, from: { p: 0 }, dur: 500 },
      },
    },
    {
      title: { vi: "So với Actuals giống nhau", en: "Compare using the same actuals" }, kind: "answer",
      body: { vi: "Actuals 52, 53, 61 cho MAE 34,67 của Naive và 1,67 của Seasonal Naive.", en: "Actuals of 52, 53, and 61 yield MAE 34.67 for naive and 1.67 for seasonal naive." },
      lines: [8], watch: { focus: "MAE 34.67 / 1.67" }, verdict: "ac", fit: "all",
      scene: {
        n3: { cls: "is-good" },
        n4: { o: 0.58 },
        e01: { p: 1 },
        e02: { p: 1 },
        e13: { p: 1, from: { p: 0 }, dur: 500 },
      },
    },
    {
      title: { vi: "Kiểm tra khi thiếu lịch sử", en: "Check insufficient history" }, kind: "recap",
      body: { vi: "Rút lịch sử còn ba ngày rồi xác định lúc nào Baseline theo tuần không dùng được. Chọn fallback rõ ràng.", en: "Shorten the history to three days and identify when the weekly baseline is unavailable. Define an explicit fallback." },
      lines: [10], watch: { focus: "History needed" }, verdict: "ac", fit: "all",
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
  scene.add("n0", { shape: shapes.block({ label: "Weekly cycle", w: 122, h: 40 }), x: 0, y: 0, shadow: true });
  scene.add("n1", { shape: shapes.block({ label: "Naive 90", w: 86, h: 40 }), x: -1.65, y: 2.5, shadow: true });
  scene.add("n2", { shape: shapes.block({ label: "Seasonal Naive", w: 140, h: 40 }), x: 1.65, y: 2.5, shadow: true });
  scene.add("n3", { shape: shapes.block({ label: "MAE 34.67 / 1.67", w: 158, h: 40 }), x: -1.65, y: 5, shadow: true });
  scene.add("n4", { shape: shapes.block({ label: "History needed", w: 140, h: 40 }), x: 1.65, y: 5, shadow: true });
  scene.link("e01", { from: "n0", to: "n1", anchor: "center", arrow: true, bend: 0 });
  scene.link("e02", { from: "n0", to: "n2", anchor: "center", arrow: true, bend: 0 });
  scene.link("e13", { from: "n1", to: "n3", anchor: "center", arrow: true, bend: 0 });
  scene.link("e24", { from: "n2", to: "n4", anchor: "center", arrow: true, bend: 0 });
}

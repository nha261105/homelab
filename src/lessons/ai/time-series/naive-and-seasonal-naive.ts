import type { Lesson } from "../../../lib/types";

// last week's cells d0 (Mon) … d6 (Sun); `on` gives a class to some of them, `gone` drops the first n days
const week = (on: Record<number, string> = {}, gone = 0) =>
  Object.fromEntries(Array.from({ length: 7 }, (_, i) =>
    [`d${i}`, i < gone ? { cls: "is-out", o: 0.5 } : { cls: on[i] ?? "" }]));
// forecasts for Mon–Wed held by each model, and the actuals they are scored against
const table = (naive: string, seasonal: string, actual: string, cn = "", cs = "", ca = "") => ({
  naive: { text: naive, cls: cn }, season: { text: seasonal, cls: cs }, actual: { text: actual, cls: ca },
});
const send = (at: number) => ({ o: 1, at, from: { at: 0.1, o: 0 }, delay: 320, dur: 500 });
const draw = { p: 1, from: { p: 0 }, delay: 120 };
const copied = { l0: { p: 1 }, l1: { p: 1 }, l2: { p: 1 }, l6: { p: 1 } };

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
  entrance: ["d0", "d1", "d2", "d3", "d4", "d5", "d6", "season", "actual", "naive"],
  legend: [
    { cls: "acc", label: { vi: "đang dùng", en: "in use" } },
    { cls: "ac", label: { vi: "sai số thấp hơn", en: "lower error" } },
    { cls: "wa", label: { vi: "sai số cao / fallback", en: "higher error / fallback" } },
    { cls: "tle", label: { vi: "không dùng được", en: "unavailable" } },
  ],
  steps: [
    {
      title: { vi: "Dự báo từ cuối Chủ nhật", en: "Forecast from Sunday night" }, kind: "problem",
      body: { vi: "Tuần trước có số đơn lần lượt 50, 55, 60, 65, 70, 80, 90. Dự báo ba ngày tiếp theo từ một mốc cố định.", en: "Last week recorded 50, 55, 60, 65, 70, 80, and 90 orders. Forecast the next three days from one fixed origin." },
      lines: [1], watch: { focus: "Weekly cycle" }, verdict: "run", fit: "all",
      scene: {
        ...week({ 6: "is-active" }), ...table("? · ? · ?", "? · ? · ?", "? · ? · ?"),
        span: { text: "last week · Mon–Sun" },
      },
    },
    {
      title: { vi: "Lặp giá trị mới nhất", en: "Repeat the latest observation" }, kind: "concept",
      body: { vi: "Naive dự báo 90 cho thứ Hai, Ba và Tư vì Chủ nhật là ngày mới nhất đã biết.", en: "Naive predicts 90 for Monday, Tuesday, and Wednesday because Sunday is the newest available value." },
      lines: [3], watch: { focus: "Naive 90" }, verdict: "run", fit: "all",
      scene: {
        ...week({ 6: "is-active" }), ...table("90 · 90 · 90", "? · ? · ?", "? · ? · ?", "is-active"),
        span: { text: "last week · Mon–Sun" },
        l6: draw, p6: send(0.55),
      },
    },
    {
      title: { vi: "Lấy ngày tương ứng tuần trước", en: "Use the matching weekday" }, kind: "step",
      body: { vi: "Seasonal Naive lấy 50, 55, 60 từ đúng thứ Hai, Ba và Tư tuần trước.", en: "Seasonal naive uses 50, 55, and 60 from the matching weekdays last week." },
      lines: [5], watch: { focus: "Seasonal Naive" }, verdict: "run", fit: "all",
      scene: {
        ...week({ 0: "is-active", 1: "is-active", 2: "is-active" }), ...table("90 · 90 · 90", "50 · 55 · 60", "? · ? · ?", "", "is-active"),
        span: { text: "last week · Mon–Sun" },
        l6: { p: 1 }, l0: draw, l1: draw, l2: draw, p0: send(0.72), p1: send(0.52), p2: send(0.32),
      },
    },
    {
      title: { vi: "So với Actuals giống nhau", en: "Compare using the same actuals" }, kind: "answer",
      body: { vi: "Actuals 52, 53, 61 cho MAE 34,67 của Naive và 1,67 của Seasonal Naive.", en: "Actuals of 52, 53, and 61 yield MAE 34.67 for naive and 1.67 for seasonal naive." },
      lines: [8], watch: { focus: "MAE 34.67 / 1.67" }, verdict: "ac", fit: "all",
      scene: {
        ...week(), ...table("90 · 90 · 90", "50 · 55 · 60", "52 · 53 · 61", "is-warn", "is-good", "is-active"),
        span: { text: "last week · Mon–Sun" },
        ...copied,
        maeN: { o: 1, w: 170, from: { w: 0, o: 0 }, delay: 320, cls: "is-warn" },
        maeS: { o: 1, w: 8, from: { w: 0, o: 0 }, delay: 640, cls: "is-good" },
      },
    },
    {
      title: { vi: "Kiểm tra khi thiếu lịch sử", en: "Check insufficient history" }, kind: "recap",
      body: { vi: "Rút lịch sử còn ba ngày rồi xác định lúc nào Baseline theo tuần không dùng được. Chọn fallback rõ ràng.", en: "Shorten the history to three days and identify when the weekly baseline is unavailable. Define an explicit fallback." },
      lines: [10], watch: { focus: "History needed" }, verdict: "ac", fit: "all",
      scene: {
        ...week({ 6: "is-active" }, 4), ...table("90 · 90 · 90", "unavailable", "52 · 53 · 61", "is-active", "is-bad"),
        span: { text: "history: Fri–Sun only" },
        l6: { p: 1 },
        fallback: { o: 1, from: { o: 0 }, delay: 640, cls: "is-warn" },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].forEach((day, i) =>
    scene.add(`d${i}`, { shape: shapes.block({ label: String([50, 55, 60, 65, 70, 80, 90][i]), sub: day, w: 50, h: 44 }), x: i - 3, y: 0, shadow: true }));
  scene.add("span", { shape: shapes.pill({ text: "last week · Mon–Sun" }), x: 0, y: 2.3 });
  scene.add("season", { shape: shapes.entity({ icon: "calendar", title: "SEASONAL NAIVE", label: "? · ? · ?", w: 176 }), x: -3.2, y: -6, shadow: true });
  scene.add("actual", { shape: shapes.doc({ title: "ACTUAL", label: "? · ? · ?", w: 150 }), x: 0, y: -6, shadow: true });
  scene.add("naive", { shape: shapes.entity({ icon: "retry", title: "NAIVE", label: "? · ? · ?", w: 176 }), x: 3.2, y: -6, shadow: true });
  scene.add("maeS", { shape: shapes.bar({ maxW: 170, label: "MAE 1.67" }), x: -3.2, y: -9.4, w: 0, o: 0 });
  scene.add("maeN", { shape: shapes.bar({ maxW: 170, label: "MAE 34.67" }), x: 3.2, y: -9.4, w: 0, o: 0 });
  scene.add("fallback", { shape: shapes.pill({ text: "fallback → naive" }), x: -3.2, y: -9.4, o: 0 });
  for (const [day, to, text] of [[0, "season", "50"], [1, "season", "55"], [2, "season", "60"], [6, "naive", "90"]]) {
    scene.link(`l${day}`, { from: `d${day}`, to, anchor: "center", arrow: true, bend: 0 });
    scene.add(`p${day}`, { shape: shapes.packet({ text }), follow: `l${day}`, at: 0.5, o: 0 });
  }
}

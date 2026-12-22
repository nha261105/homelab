import type { Lesson } from "../../../lib/types";

// series cells y0…y8 (index i sits at x = i − 4); `on` gives a class to some of them
const series = (on: Record<number, string>) =>
  Object.fromEntries(Array.from({ length: 9 }, (_, i) => [`y${i}`, { cls: on[i] ?? "" }]));
// the three operators: what each one writes into the target row
const ops = (lag7: string, mean7: string, lag1: string, c7 = "", cm = "", c1 = "") => ({
  s7: { text: `lag7 = ${lag7}`, cls: c7 }, roll: { text: `mean7 = ${mean7}`, cls: cm }, s1: { text: `lag1 = ${lag1}`, cls: c1 },
});
// a value leaving its source cell and arriving at the operator
const send = { o: 1, at: 0.55, from: { at: 0.12, o: 0 }, delay: 320, dur: 500 };
const draw = { p: 1, from: { p: 0 }, delay: 120 };

export const lesson: Lesson = {
  track: "ai", topic: "time-series", slug: "lags-and-rolling-features",
  title: { vi: "Lag và Rolling Features", en: "Lag and rolling features" },
  added: "2026-11-29",
  summary: { vi: "Dãy mẫu tăng từ 10 lên 26. Ở index 7, Actual là 24 và chỉ dùng để đánh giá dự đoán.", en: "The series rises from 10 to 26. At index 7 the actual is 24 and is reserved for evaluating the forecast." },
  level: "basic", minutes: 8, time: "Python", memory: "pandas Shift",
  goal: { vi: "Theo dõi Mean 7 = 16.", en: "Follow Mean 7 = 16." },
  codeLang: "Python",
  code: [
    "import pandas as pd",
    "y = pd.Series([10,12,14,16,18,20,22,24,26], name=\"actual\")",
    "past = y.shift(1)",
    "frame = pd.DataFrame({\"actual\":y,\"lag1\":past,\"lag7\":y.shift(7),",
    "                      \"mean7\":past.rolling(7).mean()})",
    "print(frame.iloc[7].to_dict())",
    "assert frame.iloc[7].tolist() == [24,22,10,16]",
  ],
  watch: [{ key: "focus", label: { vi: "Mốc thời gian", en: "Time point" } }],
  practice: [
    { src: "scikit-learn", name: "Common pitfalls and recommended practices", lv: "★☆☆", url: "https://scikit-learn.org/stable/common_pitfalls.html" },
  ],
  sceneOptions: { unit: 62 },
  entrance: ["y0", "y1", "y2", "y3", "y4", "y5", "y6", "y7", "y8", "s7", "roll", "s1"],
  legend: [
    { cls: "acc", label: { vi: "đầu vào của feature", en: "feature input" } },
    { cls: "ac", label: { vi: "kết quả", en: "result" } },
    { cls: "wa", label: { vi: "giá trị đích", en: "target value" } },
  ],
  steps: [
    {
      title: { vi: "Chọn ngày cần dự báo", en: "Pick the target day" }, kind: "problem",
      body: { vi: "Dãy mẫu tăng từ 10 lên 26. Ở index 7, Actual là 24 và chỉ dùng để đánh giá dự đoán.", en: "The series rises from 10 to 26. At index 7 the actual is 24 and is reserved for evaluating the forecast." },
      lines: [2], watch: { focus: "Index 7" }, verdict: "run", fit: "all",
      scene: {
        ...series({ 7: "is-active" }), ...ops("—", "—", "—"),
        role: { text: "target idx 7", x: 3, o: 1 },
      },
    },
    {
      title: { vi: "Lấy giá trị ngày trước", en: "Read the previous observation" }, kind: "concept",
      body: { vi: "shift(1) đưa 22 từ index 6 tới hàng index 7.", en: "shift(1) brings 22 from index 6 into the row at index 7." },
      lines: [3, 4], watch: { focus: "Lag 1 = 22" }, verdict: "run", fit: "all",
      scene: {
        ...series({ 6: "is-active", 7: "is-warn" }), ...ops("—", "—", "22", "", "", "is-active"),
        role: { text: "target idx 7", x: 3, o: 1 },
        l1: draw, v1: send,
      },
    },
    {
      title: { vi: "Lấy ngày cùng thứ", en: "Read the same weekday" }, kind: "step",
      body: { vi: "shift(7) lấy giá trị 10 từ index 0. Các hàng đầu thiếu lịch sử sẽ nhận NaN.", en: "shift(7) retrieves 10 from index 0. Earlier rows lacking history receive NaN." },
      lines: [4], watch: { focus: "Lag 7 = 10" }, verdict: "run", fit: "all",
      scene: {
        ...series({ 0: "is-active", 7: "is-warn" }), ...ops("10", "—", "22", "is-active"),
        role: { text: "target idx 7", x: 3, o: 1 },
        l1: { p: 1 }, l7: draw, v7: send,
      },
    },
    {
      title: { vi: "Dịch rồi mới Rolling", en: "Shift before rolling" }, kind: "answer",
      body: { vi: "Cửa sổ 10, 12, 14, 16, 18, 20, 22 có trung bình 16. Nếu rolling trực tiếp trên y, cửa sổ tại index 7 sẽ dùng cả giá trị 24.", en: "The window 10, 12, 14, 16, 18, 20, 22 averages 16. Rolling directly on y would include the target value 24 at index 7." },
      lines: [3, 5, 6], watch: { focus: "Mean 7 = 16" }, verdict: "ac", fit: "all",
      scene: {
        ...series({ 0: "is-active", 1: "is-active", 2: "is-active", 3: "is-active", 4: "is-active", 5: "is-active", 6: "is-active", 7: "is-warn" }),
        ...ops("10", "16", "22", "", "is-good"),
        role: { text: "not in window", x: 3, o: 1 },
        win: { x: -1, o: 1, from: { o: 0 } },
        l1: { p: 1 }, l7: { p: 1 }, lr: draw, vr: send,
      },
    },
    {
      title: { vi: "Kiểm tra hàng bằng tay", en: "Verify a row by hand" }, kind: "recap",
      body: { vi: "Chạy script và kiểm tra index 8. Nếu cần dự báo nhiều ngày từ cùng mốc, không dùng Actual tương lai để điền Lag.", en: "Run the script and check index 8. For forecasts several days ahead from one origin, never fill lag features with future observations." },
      lines: [6, 7], watch: { focus: "As-of features" }, verdict: "ac", fit: "all",
      scene: {
        ...series({ 1: "is-active", 2: "is-active", 3: "is-active", 4: "is-active", 5: "is-active", 6: "is-active", 7: "is-active", 8: "is-warn" }),
        ...ops("12", "18", "24", "is-good", "is-good", "is-good"),
        role: { text: "target idx 8", x: 4, o: 1 },
        win: { x: 0, o: 1 },
        r7: draw, rr: draw, r1: draw, w7: send, wr: send, w1: send,
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  [10, 12, 14, 16, 18, 20, 22, 24, 26].forEach((v, i) =>
    scene.add(`y${i}`, { shape: shapes.block({ label: String(v), sub: String(i), w: 50, h: 44 }), x: i - 4, y: 0, shadow: true }));
  scene.add("win", { shape: shapes.frame({ h: 94, top: -62 }), x: -1, y: 0, w: 436, o: 0, layer: "back" });
  scene.add("role", { shape: shapes.pill({ text: "target idx 7" }), x: 3, y: 2.3 });
  scene.add("s7", { shape: shapes.entity({ icon: "clock", title: "SHIFT(7)", label: "lag7 = —", w: 160 }), x: -4.2, y: -6, shadow: true });
  scene.add("roll", { shape: shapes.entity({ icon: "gauge", title: "ROLLING(7)", label: "mean7 = —", w: 160 }), x: -1, y: -6, shadow: true });
  scene.add("s1", { shape: shapes.entity({ icon: "clock", title: "SHIFT(1)", label: "lag1 = —", w: 160 }), x: 2.6, y: -6, shadow: true });
  // index 7 row: l7 / lr / l1 · index 8 row: r7 / rr / r1
  for (const [id, from, to, pk, text] of [
    ["l7", "y0", "s7", "v7", "10"], ["lr", "y3", "roll", "vr", "16"], ["l1", "y6", "s1", "v1", "22"],
    ["r7", "y1", "s7", "w7", "12"], ["rr", "y4", "roll", "wr", "18"], ["r1", "y7", "s1", "w1", "24"],
  ]) {
    scene.link(id, { from, to, anchor: "center", arrow: true, bend: 0 });
    scene.add(pk, { shape: shapes.packet({ text }), follow: id, at: 0.55, o: 0 });
  }
}

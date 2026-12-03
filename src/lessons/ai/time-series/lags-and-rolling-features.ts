import type { Lesson } from "../../../lib/types";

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
  steps: [
    {
      title: { vi: "Chọn ngày cần dự báo", en: "Pick the target day" }, kind: "problem",
      body: { vi: "Dãy mẫu tăng từ 10 lên 26. Ở index 7, Actual là 24 và chỉ dùng để đánh giá dự đoán.", en: "The series rises from 10 to 26. At index 7 the actual is 24 and is reserved for evaluating the forecast." },
      lines: [2], watch: { focus: "Index 7" }, verdict: "run", fit: "all",
      scene: {
        n0: { text: "7", cls: "is-active" },
        n1: { text: "24", cls: "is-active" },
        n2: { text: "—", cls: "is-active" },
        n3: { text: "—", cls: "is-active" },
        n4: { text: "—", cls: "is-active" },
        n5: { text: "6", cls: "is-active" },
      },
    },
    {
      title: { vi: "Lấy giá trị ngày trước", en: "Read the previous observation" }, kind: "concept",
      body: { vi: "shift(1) đưa 22 từ index 6 tới hàng index 7.", en: "shift(1) brings 22 from index 6 into the row at index 7." },
      lines: [3, 4], watch: { focus: "Lag 1 = 22" }, verdict: "run", fit: "all",
      scene: {
        n0: { text: "7", cls: "" },
        n1: { text: "24", cls: "is-active" },
        n2: { text: "22", cls: "is-active" },
        n3: { text: "—", cls: "" },
        n4: { text: "—", cls: "" },
        n5: { text: "6", cls: "" },
      },
    },
    {
      title: { vi: "Lấy ngày cùng thứ", en: "Read the same weekday" }, kind: "step",
      body: { vi: "shift(7) lấy giá trị 10 từ index 0. Các hàng đầu thiếu lịch sử sẽ nhận NaN.", en: "shift(7) retrieves 10 from index 0. Earlier rows lacking history receive NaN." },
      lines: [4], watch: { focus: "Lag 7 = 10" }, verdict: "run", fit: "all",
      scene: {
        n0: { text: "7", cls: "" },
        n1: { text: "24", cls: "" },
        n2: { text: "22", cls: "is-active" },
        n3: { text: "10", cls: "is-active" },
        n4: { text: "—", cls: "" },
        n5: { text: "6", cls: "" },
      },
    },
    {
      title: { vi: "Dịch rồi mới Rolling", en: "Shift before rolling" }, kind: "answer",
      body: { vi: "Cửa sổ 10, 12, 14, 16, 18, 20, 22 có trung bình 16. Nếu rolling trực tiếp trên y, cửa sổ tại index 7 sẽ dùng cả giá trị 24.", en: "The window 10, 12, 14, 16, 18, 20, 22 averages 16. Rolling directly on y would include the target value 24 at index 7." },
      lines: [3, 5, 6], watch: { focus: "Mean 7 = 16" }, verdict: "ac", fit: "all",
      scene: {
        n0: { text: "7", cls: "" },
        n1: { text: "24", cls: "" },
        n2: { text: "22", cls: "" },
        n3: { text: "10", cls: "is-active" },
        n4: { text: "16", cls: "is-good" },
        n5: { text: "6", cls: "" },
      },
    },
    {
      title: { vi: "Kiểm tra hàng bằng tay", en: "Verify a row by hand" }, kind: "recap",
      body: { vi: "Chạy script và kiểm tra index 8. Nếu cần dự báo nhiều ngày từ cùng mốc, không dùng Actual tương lai để điền Lag.", en: "Run the script and check index 8. For forecasts several days ahead from one origin, never fill lag features with future observations." },
      lines: [6, 7], watch: { focus: "As-of features" }, verdict: "ac", fit: "all",
      scene: {
        n0: { text: "8", cls: "is-good" },
        n1: { text: "26", cls: "is-good" },
        n2: { text: "24", cls: "is-good" },
        n3: { text: "12", cls: "is-good" },
        n4: { text: "18", cls: "is-good" },
        n5: { text: "7", cls: "is-good" },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("n0", { shape: shapes.block({ label: "7", sub: "target idx", w: 92, h: 40 }), x: -1.63, y: 0.0, shadow: true });
  scene.add("n1", { shape: shapes.block({ label: "24", sub: "Actual", w: 92, h: 40 }), x: 0.0, y: 0.0, shadow: true });
  scene.add("n2", { shape: shapes.block({ label: "—", sub: "lag1", w: 92, h: 40 }), x: 1.63, y: 0.0, shadow: true });
  scene.add("n3", { shape: shapes.block({ label: "—", sub: "lag7", w: 92, h: 40 }), x: -1.63, y: 3.13, shadow: true });
  scene.add("n4", { shape: shapes.block({ label: "—", sub: "mean7", w: 92, h: 40 }), x: 0.0, y: 3.13, shadow: true });
  scene.add("n5", { shape: shapes.block({ label: "6", sub: "last seen", w: 92, h: 40 }), x: 1.63, y: 3.13, shadow: true });
}

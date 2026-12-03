import type { Lesson } from "../../../lib/types";

export const lesson: Lesson = {
  track: "ai", topic: "forecasting", slug: "prediction-intervals",
  title: { vi: "Prediction Interval và Coverage", en: "Prediction intervals and coverage" },
  added: "2026-11-29",
  summary: { vi: "Năm sai số tuyệt đối từ Calibration là 1, 2, 2, 3, 4. Dữ liệu Test được để riêng.", en: "The calibration absolute errors are 1, 2, 2, 3, and 4. Test data is held out." },
  level: "basic", minutes: 8, time: "Python", memory: "Coverage",
  goal: { vi: "Theo dõi Coverage 75%.", en: "Follow Coverage 75%." },
  codeLang: "Python",
  code: [
    "import numpy as np",
    "calibration_errors = np.array([1,2,2,3,4])",
    "radius = np.quantile(calibration_errors,.9,method=\"higher\")",
    "point = np.array([100,100,100,100])",
    "actual = np.array([103,98,105,100])",
    "lower,upper = point-radius,point+radius",
    "covered = (lower&lt;=actual) &amp; (actual&lt;=upper)",
    "print(radius, covered.tolist())",
    "print(covered.mean(), (upper-lower).mean())",
    "assert covered.sum() == 3",
  ],
  watch: [{ key: "focus", label: { vi: "Đang đo", en: "Measured" } }],
  practice: [
    { src: "Hyndman & Athanasopoulos", name: "The forecaster’s toolbox", lv: "★☆☆", url: "https://otexts.com/fpp3/toolbox.html" },
  ],
  sceneOptions: { unit: 62 },
  steps: [
    {
      title: { vi: "Giữ riêng sai số Calibration", en: "Keep calibration errors separate" }, kind: "problem",
      body: { vi: "Năm sai số tuyệt đối từ Calibration là 1, 2, 2, 3, 4. Dữ liệu Test được để riêng.", en: "The calibration absolute errors are 1, 2, 2, 3, and 4. Test data is held out." },
      lines: [1], watch: { focus: "Calibration" }, verdict: "run", fit: "all",
      scene: {
        n0: { text: "—", cls: "is-active" },
        n1: { text: "—", cls: "is-active" },
        n2: { text: "—", cls: "is-active" },
        n3: { text: "—", cls: "is-active" },
        n4: { text: "—", cls: "is-active" },
        n5: { text: "—", cls: "is-active" },
      },
    },
    {
      title: { vi: "Đặt độ rộng từ sai số", en: "Set the radius from errors" }, kind: "concept",
      body: { vi: "Quantile 0,9 với method=\"higher\" lấy 4. Đây là cách dựng khoảng thực nghiệm.", en: "The 0.9 quantile with method=\"higher\" yields 4. This is an empirical interval construction." },
      lines: [3], watch: { focus: "Radius 4" }, verdict: "run", fit: "all",
      scene: {
        n0: { text: "—", cls: "" },
        n1: { text: "—", cls: "is-active" },
        n2: { text: "—", cls: "" },
        n3: { text: "—", cls: "" },
        n4: { text: "—", cls: "" },
        n5: { text: "8", cls: "is-active" },
      },
    },
    {
      title: { vi: "Đặt bốn Actual cạnh khoảng", en: "Place actuals beside their intervals" }, kind: "step",
      body: { vi: "Bốn dự đoán điểm đều 100, nên mỗi khoảng là [96,104]. 105 nằm ngoài, ba điểm còn lại nằm trong.", en: "All four point forecasts are 100, so each interval is [96,104]. The value 105 is outside and the other three are inside." },
      lines: [5], watch: { focus: "96 .. 104" }, verdict: "run", fit: "all",
      scene: {
        n0: { text: "103", cls: "is-active" },
        n1: { text: "98", cls: "is-active" },
        n2: { text: "105", cls: "is-active" },
        n3: { text: "100", cls: "is-active" },
        n4: { text: "3 / 4", cls: "is-active" },
        n5: { text: "8", cls: "" },
      },
    },
    {
      title: { vi: "Đo Coverage và Width", en: "Measure coverage and width" }, kind: "answer",
      body: { vi: "3/4 được bao phủ, tức 75%, và độ rộng trung bình là 8. Mốc quantile dùng để dựng khoảng nên không tự bảo đảm Coverage trên Test.", en: "Three of four are covered, or 75%, with average width 8. The quantile used to build intervals does not guarantee test coverage." },
      lines: [8], watch: { focus: "Coverage 75%" }, verdict: "ac", fit: "all",
      scene: {
        n0: { text: "103", cls: "" },
        n1: { text: "98", cls: "" },
        n2: { text: "105", cls: "" },
        n3: { text: "100", cls: "is-active" },
        n4: { text: "75%", cls: "is-good" },
        n5: { text: "8", cls: "" },
      },
    },
    {
      title: { vi: "Theo dõi theo Horizon", en: "Track coverage by horizon" }, kind: "recap",
      body: { vi: "Chạy script rồi chia đánh giá theo Horizon. So Coverage và Width khi mức biến động thay đổi.", en: "Run the script and group evaluation by horizon. Compare coverage and width as volatility changes." },
      lines: [10], watch: { focus: "By horizon" }, verdict: "ac", fit: "all",
      scene: {
        n0: { text: "103", cls: "" },
        n1: { text: "98", cls: "" },
        n2: { text: "105", cls: "" },
        n3: { text: "100", cls: "" },
        n4: { text: "75%", cls: "is-active" },
        n5: { text: "8", cls: "" },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("n0", { shape: shapes.block({ label: "—", sub: "Actual A", w: 92, h: 40 }), x: -1.63, y: 0.0, shadow: true });
  scene.add("n1", { shape: shapes.block({ label: "—", sub: "Actual B", w: 92, h: 40 }), x: 0.0, y: 0.0, shadow: true });
  scene.add("n2", { shape: shapes.block({ label: "—", sub: "Actual C", w: 92, h: 40 }), x: 1.63, y: 0.0, shadow: true });
  scene.add("n3", { shape: shapes.block({ label: "—", sub: "Actual D", w: 92, h: 40 }), x: -1.63, y: 3.13, shadow: true });
  scene.add("n4", { shape: shapes.block({ label: "—", sub: "covered", w: 92, h: 40 }), x: 0.0, y: 3.13, shadow: true });
  scene.add("n5", { shape: shapes.block({ label: "—", sub: "width", w: 92, h: 40 }), x: 1.63, y: 3.13, shadow: true });
}

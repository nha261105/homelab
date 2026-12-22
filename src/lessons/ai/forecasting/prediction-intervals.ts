import type { Lesson } from "../../../lib/types";

// calibration errors: the one picked by the quantile stays lit
const errs = (cls = "", rest = cls, o = 1) => ({ e1: { cls: rest, o }, e2: { cls: rest, o }, e3: { cls: rest, o }, e4: { cls: rest, o }, e5: { cls } });
// actuals sit at the height of their value (20 px per order), so inside/outside the band is visible
const hidden = () => ({ a: { text: "A ?", o: 0.55 }, b: { text: "B ?", o: 0.55 }, c: { text: "C ?", o: 0.55 }, d: { text: "D ?", o: 0.55 } });
const shown = (inside = "is-good", outside = "is-bad") => ({ a: { text: "A 103", cls: inside }, b: { text: "B 98", cls: inside }, c: { text: "C 105", cls: outside }, d: { text: "D 100", cls: inside } });
const band = () => ({ w: 380, o: 1 });
const bounds = () => ({ hi: { o: 1 }, lo: { o: 1 }, width: { o: 1 } });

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
  legend: [
    { cls: "acc", label: { vi: "đang đọc", en: "in focus" } },
    { cls: "ac", label: { vi: "Actual trong khoảng", en: "actual inside" } },
    { cls: "wa", label: { vi: "ngoài khoảng / cần theo dõi", en: "outside / watch" } },
  ],
  steps: [
    {
      title: { vi: "Giữ riêng sai số Calibration", en: "Keep calibration errors separate" }, kind: "problem",
      body: { vi: "Năm sai số tuyệt đối từ Calibration là 1, 2, 2, 3, 4. Dữ liệu Test được để riêng.", en: "The calibration absolute errors are 1, 2, 2, 3, and 4. Test data is held out." },
      lines: [1], watch: { focus: "Calibration" }, verdict: "run", fit: "all",
      scene: {
        ...errs("is-active"), fc: { text: "point 100", o: 0.55 }, ...hidden(),
        band: { w: 0 }, cov: { text: "coverage ?", w: 0 },
      },
    },
    {
      title: { vi: "Đặt độ rộng từ sai số", en: "Set the radius from errors" }, kind: "concept",
      body: { vi: "Quantile 0,9 với method=\"higher\" lấy 4. Đây là cách dựng khoảng thực nghiệm.", en: "The 0.9 quantile with method=\"higher\" yields 4. This is an empirical interval construction." },
      lines: [3], watch: { focus: "Radius 4" }, verdict: "run", fit: "all",
      scene: {
        ...errs("is-active", "is-out", 0.55), fc: { text: "100 ± 4", cls: "is-active", delay: 640 }, ...hidden(),
        q: { p: 1, from: { p: 0 }, delay: 280, dur: 380 }, r: { follow: "q", at: 0.55, from: { at: 0.15, o: 0 }, o: 1, cls: "is-active", delay: 280, dur: 420 },
        band: { ...band(), from: { w: 0 }, delay: 700, dur: 450 }, hi: { o: 1, from: { o: 0 }, delay: 900 }, lo: { o: 1, from: { o: 0 }, delay: 900 }, width: { o: 1, from: { o: 0 }, delay: 900 },
        cov: { text: "coverage ?", w: 0 },
      },
    },
    {
      title: { vi: "Đặt bốn Actual cạnh khoảng", en: "Place actuals beside their intervals" }, kind: "step",
      body: { vi: "Bốn dự đoán điểm đều 100, nên mỗi khoảng là [96,104]. 105 nằm ngoài, ba điểm còn lại nằm trong.", en: "All four point forecasts are 100, so each interval is [96,104]. The value 105 is outside and the other three are inside." },
      lines: [5], watch: { focus: "96 .. 104" }, verdict: "run", fit: "all",
      scene: {
        ...errs("", "", 0.55), fc: { text: "100 ± 4" },
        a: { text: "A 103", cls: "is-good", o: 1, from: { y: -6.5, o: 0 }, delay: 0, ease: "drop" }, b: { text: "B 98", cls: "is-good", o: 1, from: { y: -3.3, o: 0 }, delay: 120, ease: "drop" },
        c: { text: "C 105", cls: "is-bad", o: 1, from: { y: -7.6, o: 0 }, delay: 240, ease: "drop" }, d: { text: "D 100", cls: "is-good", o: 1, from: { y: -4.6, o: 0 }, delay: 360, ease: "drop" },
        q: { p: 1 }, band: band(), ...bounds(),
        cov: { text: "covered 3 / 4", w: 180, cls: "is-active", from: { w: 0 }, delay: 700 },
      },
    },
    {
      title: { vi: "Đo Coverage và Width", en: "Measure coverage and width" }, kind: "answer",
      body: { vi: "3/4 được bao phủ, tức 75%, và độ rộng trung bình là 8. Mốc quantile dùng để dựng khoảng nên không tự bảo đảm Coverage trên Test.", en: "Three of four are covered, or 75%, with average width 8. The quantile used to build intervals does not guarantee test coverage." },
      lines: [8], watch: { focus: "Coverage 75%" }, verdict: "ac", fit: "all",
      scene: {
        ...errs("", "", 0.55), fc: { text: "100 ± 4" }, ...shown(),
        q: { p: 1 }, band: band(), ...bounds(), width: { o: 1, fx: "pulse", delay: 640 },
        cov: { text: "coverage 75%", w: 180, cls: "is-warn", delay: 280, fx: { type: "hop", amp: 0.2 } },
      },
    },
    {
      title: { vi: "Theo dõi theo Horizon", en: "Track coverage by horizon" }, kind: "recap",
      body: { vi: "Chạy script rồi chia đánh giá theo Horizon. So Coverage và Width khi mức biến động thay đổi.", en: "Run the script and group evaluation by horizon. Compare coverage and width as volatility changes." },
      lines: [10], watch: { focus: "By horizon" }, verdict: "ac", fit: "all",
      scene: {
        ...errs("", "", 0.55), fc: { text: "100 ± 4", cls: "is-active" }, ...shown(),
        q: { p: 1 }, band: band(), ...bounds(),
        cov: { text: "75% · by horizon?", w: 180, cls: "is-active" },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("cap", { shape: shapes.pill({ text: "calibration |error|" }), x: -4.2, y: -9.9 });
  [1, 2, 2, 3, 4].forEach((v, i) =>
    scene.add(`e${i + 1}`, { shape: shapes.block({ label: String(v), w: 46, h: 40 }), x: -6.2 + i, y: -8, shadow: true }));
  scene.add("fc", { shape: shapes.model({ title: "FORECAST", label: "point 100", w: 150 }), x: -4.2, y: -1.39, shadow: true });
  // band: bottom edge = 96, top edge = 104
  scene.add("band", { shape: shapes.frame({ h: 160, top: -160 }), x: 0.75, y: 0, w: 0, layer: "back" });
  scene.add("hi", { shape: shapes.pill({ text: "104" }), x: 4.5, y: -4.74, o: 0 });
  scene.add("lo", { shape: shapes.pill({ text: "96" }), x: 4.5, y: 0.42, o: 0 });
  scene.add("width", { shape: shapes.pill({ text: "width 8" }), x: 4.7, y: -2.16, o: 0 });
  for (const [id, text, x, y] of [["a", "A ?", -1.5, -4], ["b", "B ?", 0, -0.77], ["c", "C ?", 1.5, -5.29], ["d", "D ?", 3, -2.06]])
    scene.add(id, { shape: shapes.block({ label: text, w: 70, h: 28, depth: 4 }), x, y, o: 0.55 });
  scene.add("cov", { shape: shapes.bar({ maxW: 240, label: "coverage ?" }), x: 0.75, y: 2.5, w: 0 });
  scene.link("q", { from: "e5", to: "fc", anchor: "center", arrow: true, bend: 0 });
  scene.add("r", { shape: shapes.packet({ text: "±4" }), o: 0, at: 0.5 });
}

import type { Lesson } from "../../../lib/types";

export const lesson: Lesson = {
  track: "ai", topic: "data-fundamentals", slug: "prediction-time-and-leakage",
  title: { vi: "Prediction Time và Data Leakage", en: "Prediction time and data leakage" },
  added: "2026-11-29",
  summary: { vi: "Ở lúc tạo đơn, app cần dự đoán giao trễ. Feature hợp lệ phải đã có vào thời điểm đó.", en: "When the order is placed, the app predicts a late delivery. Valid features must already exist at that point." },
  level: "basic", minutes: 8, time: "Python", memory: "Feature Availability",
  goal: { vi: "Theo dõi Leaked 100%.", en: "Follow Leaked 100%." },
  codeLang: "Python",
  code: [
    "available_at = {\"item_count\": 0, \"warehouse_scan\": 2, \"days_to_deliver\": 5}",
    "def features(cutoff):",
    "    return [name for name, time in available_at.items() if time &lt;= cutoff]",
    "print(features(0))",
    "print(features(2))",
    "labels = [0, 1, 0, 1]",
    "actual_days = [2, 5, 1, 4]",
    "leaked = [int(days &gt; 3) for days in actual_days]",
    "assert leaked == labels",
    "print(\"leaked accuracy:\", sum(a == b for a, b in zip(leaked, labels)) / len(labels))",
  ],
  watch: [{ key: "focus", label: { vi: "Dữ liệu", en: "Data" } }],
  practice: [
    { src: "scikit-learn", name: "Common pitfalls and recommended practices", lv: "★☆☆", url: "https://scikit-learn.org/stable/common_pitfalls.html" },
  ],
  sceneOptions: { pad: 42, unit: 62 },
  legend: [
    { cls: "acc", label: { vi: "đã có lúc dự đoán", en: "available at cutoff" } },
    { cls: "ac", label: { vi: "đã kiểm tra", en: "audited" } },
    { cls: "wa", label: { vi: "rò rỉ", en: "leaked" } },
    { cls: "dim", label: { vi: "chưa có", en: "not yet available" } },
  ],
  entrance: ["cut", "f0", "f2", "f5", "model"],
  steps: [
    {
      title: { vi: "Xác định mốc dự đoán", en: "Fix the prediction cutoff" }, kind: "problem",
      body: { vi: "Ở lúc tạo đơn, app cần dự đoán giao trễ. Feature hợp lệ phải đã có vào thời điểm đó.", en: "When the order is placed, the app predicts a late delivery. Valid features must already exist at that point." },
      lines: [1, 2], watch: { focus: "Order t=0" }, verdict: "run", fit: "all",
      scene: {
        win: { x: -3.5, w: 150 },
        cut: { text: "cutoff t=0" },
        model: { text: "late?", cls: "is-active" },
        f0: { cls: "is-active", delay: 280, fx: "hop" },
        f2: { o: 0.58 },
        f5: { o: 0.58 },
      },
    },
    {
      title: { vi: "Giữ số món trong đơn", en: "Keep the known item count" }, kind: "concept",
      body: { vi: "item_count có ở t=0. warehouse_scan chỉ xuất hiện khi kho quét đơn ở t=2.", en: "item_count exists at t=0. warehouse_scan appears only after a warehouse scan at t=2." },
      lines: [1, 3, 4], watch: { focus: "Available now" }, verdict: "run", fit: "all",
      scene: {
        win: { x: -3.5, w: 150 },
        cut: { text: "cutoff t=0" },
        model: { text: "features(0)", cls: "is-active", delay: 640 },
        f0: { cls: "is-active" },
        f2: { cls: "is-out", delay: 280 },
        f5: { cls: "is-out", delay: 280 },
        e0: { p: 1, from: { p: 0 }, delay: 120, dur: 400 },
        items: { follow: "e0", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, cls: "is-active", delay: 280, dur: 420 },
      },
    },
    {
      title: { vi: "Đổi mốc sẽ đổi Feature", en: "A new cutoff changes features" }, kind: "step",
      body: { vi: "Nếu quyết định được đưa ra lúc xuất kho, hai trường đầu đều có thể dùng. Ngày giao thực tế vẫn nằm sau mốc này.", en: "If the decision happens at dispatch, both early fields may be usable. Actual delivery time is still in the future." },
      lines: [3, 5], watch: { focus: "Warehouse t=2" }, verdict: "run", fit: "all",
      scene: {
        win: { x: -2.1, w: 324, dur: 560 },
        cut: { text: "cutoff t=2" },
        model: { text: "features(2)", cls: "is-active", delay: 800 },
        f0: { cls: "is-active" },
        f2: { cls: "is-active", delay: 400, fx: "hop" },
        f5: { cls: "is-out" },
        e0: { p: 1 },
        e2: { p: 1, from: { p: 0 }, delay: 440, dur: 380 },
        scan: { follow: "e2", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, cls: "is-active", delay: 600, dur: 420 },
      },
    },
    {
      title: { vi: "Nhận diện điểm ảo", en: "Recognize a misleading score" }, kind: "answer",
      body: { vi: "Dùng actual_days để suy nhãn cho đúng cả bốn mẫu, vì nhãn trễ được định nghĩa từ chính giá trị ấy.", en: "Using actual_days gets all four labels right because lateness is defined from that value." },
      lines: [6, 7, 8, 9, 10], watch: { focus: "Leaked 100%" }, verdict: "ac", fit: "all",
      scene: {
        win: { x: -2.1, w: 324 },
        cut: { text: "cutoff t=2" },
        model: { text: "acc 100%", cls: "is-bad", delay: 900, fx: "shake" },
        f0: {},
        f2: {},
        f5: { cls: "is-bad", delay: 100 },
        e5: { p: 1, from: { p: 0 }, delay: 180, dur: 380, cls: "v-gt" },
        days: { follow: "e5", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, cls: "is-bad", delay: 320, dur: 420 },
        p0: { o: 1, from: { o: 0 }, cls: "is-warn", delay: 500, dur: 300 },
        p1: { o: 1, from: { o: 0 }, cls: "is-warn", delay: 560, dur: 300 },
        p2: { o: 1, from: { o: 0 }, cls: "is-warn", delay: 620, dur: 300 },
        p3: { o: 1, from: { o: 0 }, cls: "is-warn", delay: 680, dur: 300 },
        y0: { o: 1, from: { o: 0 }, delay: 640, dur: 300 },
        y1: { o: 1, from: { o: 0 }, delay: 700, dur: 300 },
        y2: { o: 1, from: { o: 0 }, delay: 760, dur: 300 },
        y3: { o: 1, from: { o: 0 }, delay: 820, dur: 300 },
        pn: { o: 1, from: { o: 0 }, delay: 500, dur: 300 },
        yn: { o: 1, from: { o: 0 }, delay: 640, dur: 300 },
      },
    },
    {
      title: { vi: "Kiểm tra dữ liệu như lúc chạy thật", en: "Audit production availability" }, kind: "recap",
      body: { vi: "Chạy ví dụ cho mốc 0 và 2. Khi kiểm tra bảng thật, ghi thời điểm trường được tạo và thời điểm nó có thể được ứng dụng đọc.", en: "Run the example at cutoffs 0 and 2. For real tables track both when a field is created and when the app can access it." },
      lines: [1, 3, 5], watch: { focus: "Cutoff audit" }, verdict: "ac", fit: "all",
      scene: {
        win: { x: -2.1, w: 324 },
        cut: { text: "cutoff t=2" },
        model: { text: "features(t)", cls: "is-good", delay: 640 },
        f0: { cls: "is-good", delay: 280 },
        f2: { cls: "is-good", delay: 380 },
        f5: { cls: "is-out" },
        e0: { p: 1, from: { p: 0 }, dur: 380, cls: "v-eq" },
        e2: { p: 1, from: { p: 0 }, delay: 140, dur: 380, cls: "v-eq" },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("win", { shape: shapes.frame({ h: 120, top: -74 }), x: -3.5, y: 0, w: 150, layer: "back" });
  scene.add("cut", { shape: shapes.pill({ text: "cutoff t=0" }), x: -3.5, y: -3.2 });
  scene.add("model", { shape: shapes.model({ label: "late?", w: 180 }), x: 0, y: -6, shadow: true });
  scene.add("f0", { shape: shapes.tile({ icon: "hash", label: "item_count", sub: "t=0" }), x: -3.5, y: 0, shadow: true });
  scene.add("f2", { shape: shapes.tile({ icon: "search", label: "warehouse_scan", sub: "t=2" }), x: -0.7, y: 0, shadow: true });
  scene.add("f5", { shape: shapes.tile({ icon: "calendar", label: "days_to_deliver", sub: "t=5" }), x: 3.5, y: 0, shadow: true });
  scene.add("pn", { shape: shapes.pill({ text: "leaked" }), x: -3.5, y: 3.9, o: 0 });
  scene.add("yn", { shape: shapes.pill({ text: "labels" }), x: -3.5, y: 6.6, o: 0 });
  [2, 5, 1, 4].forEach((d, i) => {
    const x = -1.8 + i * 1.2, late = d > 3 ? 1 : 0;
    scene.add(`p${i}`, { shape: shapes.block({ label: late, sub: `${d} days`, h: 40 }), x, y: 4.2, o: 0 });
    scene.add(`y${i}`, { shape: shapes.block({ label: late, h: 40 }), x, y: 6.9, o: 0 });
  });
  scene.link("e0", { from: "f0", to: "model", anchor: "center", arrow: true, bend: 0 });
  scene.link("e2", { from: "f2", to: "model", anchor: "center", arrow: true, bend: 0 });
  scene.link("e5", { from: "f5", to: "model", anchor: "center", arrow: true, bend: 0 });
  for (const [id, text] of [["items", "items"], ["scan", "scan"], ["days", "days"]])
    scene.add(id, { shape: shapes.packet({ text }), o: 0, at: 0.5 });
}

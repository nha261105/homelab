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
  sceneOptions: { unit: 62 },
  steps: [
    {
      title: { vi: "Xác định mốc dự đoán", en: "Fix the prediction cutoff" }, kind: "problem",
      body: { vi: "Ở lúc tạo đơn, app cần dự đoán giao trễ. Feature hợp lệ phải đã có vào thời điểm đó.", en: "When the order is placed, the app predicts a late delivery. Valid features must already exist at that point." },
      lines: [1, 2], watch: { focus: "Order t=0" }, verdict: "run", fit: "all",
      scene: {
        n0: { cls: "is-active" },
        n1: { o: 0.58 },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
      },
    },
    {
      title: { vi: "Giữ số món trong đơn", en: "Keep the known item count" }, kind: "concept",
      body: { vi: "item_count có ở t=0. warehouse_scan chỉ xuất hiện khi kho quét đơn ở t=2.", en: "item_count exists at t=0. warehouse_scan appears only after a warehouse scan at t=2." },
      lines: [1, 3, 4], watch: { focus: "Available now" }, verdict: "run", fit: "all",
      scene: {
        n1: { cls: "is-active" },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        e01: { p: 1, from: { p: 0 }, dur: 500 },
      },
    },
    {
      title: { vi: "Đổi mốc sẽ đổi Feature", en: "A new cutoff changes features" }, kind: "step",
      body: { vi: "Nếu quyết định được đưa ra lúc xuất kho, hai trường đầu đều có thể dùng. Ngày giao thực tế vẫn nằm sau mốc này.", en: "If the decision happens at dispatch, both early fields may be usable. Actual delivery time is still in the future." },
      lines: [3, 5], watch: { focus: "Warehouse t=2" }, verdict: "run", fit: "all",
      scene: {
        n2: { cls: "is-active" },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        e01: { p: 1 },
        e12: { p: 1, from: { p: 0 }, dur: 500 },
      },
    },
    {
      title: { vi: "Nhận diện điểm ảo", en: "Recognize a misleading score" }, kind: "answer",
      body: { vi: "Dùng actual_days để suy nhãn cho đúng cả bốn mẫu, vì nhãn trễ được định nghĩa từ chính giá trị ấy.", en: "Using actual_days gets all four labels right because lateness is defined from that value." },
      lines: [6, 7, 8, 9, 10], watch: { focus: "Leaked 100%" }, verdict: "ac", fit: "all",
      scene: {
        n3: { cls: "is-good" },
        n4: { o: 0.58 },
        e01: { p: 1 },
        e12: { p: 1 },
        e23: { p: 1, from: { p: 0 }, dur: 500 },
      },
    },
    {
      title: { vi: "Kiểm tra dữ liệu như lúc chạy thật", en: "Audit production availability" }, kind: "recap",
      body: { vi: "Chạy ví dụ cho mốc 0 và 2. Khi kiểm tra bảng thật, ghi thời điểm trường được tạo và thời điểm nó có thể được ứng dụng đọc.", en: "Run the example at cutoffs 0 and 2. For real tables track both when a field is created and when the app can access it." },
      lines: [1, 3, 5], watch: { focus: "Cutoff audit" }, verdict: "ac", fit: "all",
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
  scene.add("n0", { shape: shapes.block({ label: "Order t=0", w: 95, h: 40 }), x: -1.65, y: 0, shadow: true });
  scene.add("n1", { shape: shapes.block({ label: "Available now", w: 131, h: 40 }), x: 1.65, y: 0, shadow: true });
  scene.add("n2", { shape: shapes.block({ label: "Warehouse t=2", w: 131, h: 40 }), x: 1.65, y: 2.5, shadow: true });
  scene.add("n3", { shape: shapes.block({ label: "Leaked 100%", w: 113, h: 40 }), x: -1.65, y: 2.5, shadow: true });
  scene.add("n4", { shape: shapes.block({ label: "Cutoff audit", w: 122, h: 40 }), x: 0, y: 5, shadow: true });
  scene.link("e01", { from: "n0", to: "n1", anchor: "center", arrow: true, bend: 0 });
  scene.link("e12", { from: "n1", to: "n2", anchor: "center", arrow: true, bend: 0 });
  scene.link("e23", { from: "n2", to: "n3", anchor: "center", arrow: true, bend: 0 });
  scene.link("e34", { from: "n3", to: "n4", anchor: "center", arrow: true, bend: 0 });
}

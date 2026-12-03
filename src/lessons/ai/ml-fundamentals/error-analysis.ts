import type { Lesson } from "../../../lib/types";

export const lesson: Lesson = {
  track: "ai", topic: "ml-fundamentals", slug: "error-analysis",
  title: { vi: "Error Analysis theo nhóm dữ liệu", en: "Error analysis by data slice" },
  added: "2026-11-29",
  summary: { vi: "Có 16 đơn, 12 đơn trễ. Model bắt được chín, tạo Recall toàn tập 0,75.", en: "There are 16 orders, 12 of them late. The model catches nine for an overall recall of 0.75." },
  level: "basic", minutes: 8, time: "Python", memory: "Slice Recall",
  goal: { vi: "Theo dõi Support.", en: "Follow Support." },
  codeLang: "Python",
  code: [
    "from sklearn.metrics import recall_score",
    "regions = [\"north\"]*12 + [\"south\"]*4",
    "actual = [1]*10 + [0]*2 + [1]*2 + [0]*2",
    "pred = [1]*9 + [0]*3 + [0]*4",
    "print(\"overall\", len(actual), sum(actual), recall_score(actual,pred))",
    "for region in [\"north\",\"south\"]:",
    "    pairs = [(y,p) for r,y,p in zip(regions,actual,pred) if r==region]",
    "    y,p = zip(*pairs)",
    "    print(region, len(y), sum(y), recall_score(y,p))",
  ],
  watch: [{ key: "focus", label: { vi: "Đang đo", en: "Measured" } }],
  practice: [
    { src: "scikit-learn", name: "Metrics and scoring", lv: "★☆☆", url: "https://scikit-learn.org/stable/modules/model_evaluation.html" },
  ],
  sceneOptions: { unit: 62 },
  steps: [
    {
      title: { vi: "Đọc metric toàn tập", en: "Read the aggregate metric" }, kind: "problem",
      body: { vi: "Có 16 đơn, 12 đơn trễ. Model bắt được chín, tạo Recall toàn tập 0,75.", en: "There are 16 orders, 12 of them late. The model catches nine for an overall recall of 0.75." },
      lines: [1], watch: { focus: "16 orders" }, verdict: "run", fit: "all",
      scene: {
        n0: { cls: "is-active" },
        n1: { o: 0.58 },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
      },
    },
    {
      title: { vi: "Tính theo vùng North", en: "Slice the northern region" }, kind: "concept",
      body: { vi: "North có 12 mẫu và 10 ca trễ. Chín ca được báo nên Recall là 0,9.", en: "North has twelve examples and ten late orders. Nine are flagged, giving recall 0.9." },
      lines: [3], watch: { focus: "North 9/10" }, verdict: "run", fit: "all",
      scene: {
        n1: { cls: "is-active" },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        e01: { p: 1, from: { p: 0 }, dur: 500 },
      },
    },
    {
      title: { vi: "Tính theo vùng South", en: "Slice the southern region" }, kind: "step",
      body: { vi: "South có bốn mẫu và hai ca trễ. Cả hai bị bỏ sót, Recall bằng 0 trong fixture.", en: "South has four examples and two late orders. Both are missed, so recall is zero in this fixture." },
      lines: [5], watch: { focus: "South 0/2" }, verdict: "run", fit: "all",
      scene: {
        n2: { cls: "is-active" },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        e01: { p: 1 },
        e02: { p: 1, from: { p: 0 }, dur: 500 },
      },
    },
    {
      title: { vi: "Đọc cả số mẫu và lỗi", en: "Read support alongside errors" }, kind: "answer",
      body: { vi: "Một mẫu nhỏ khiến metric dễ dao động. Ghi số mẫu và số ca dương tính, rồi đọc hai ca bị bỏ sót.", en: "A tiny slice yields a noisy score. Record sample count and positive support, then inspect both misses." },
      lines: [7], watch: { focus: "Support" }, verdict: "ac", fit: "all",
      scene: {
        n3: { cls: "is-good" },
        n4: { o: 0.58 },
        e01: { p: 1 },
        e02: { p: 1 },
        e13: { p: 1, from: { p: 0 }, dur: 500 },
      },
    },
    {
      title: { vi: "Quyết định thu dữ liệu gì", en: "Decide what data to collect" }, kind: "recap",
      body: { vi: "Chạy bảng slice rồi thêm dữ liệu South có nhãn trước khi đổi model hoặc Threshold.", en: "Run the slice report and collect more labeled southern examples before tuning the model or threshold." },
      lines: [9], watch: { focus: "Review" }, verdict: "ac", fit: "all",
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
  scene.add("n0", { shape: shapes.block({ label: "16 orders", w: 95, h: 40 }), x: 0, y: 0, shadow: true });
  scene.add("n1", { shape: shapes.block({ label: "North 9/10", w: 104, h: 40 }), x: -1.65, y: 2.5, shadow: true });
  scene.add("n2", { shape: shapes.block({ label: "South 0/2", w: 95, h: 40 }), x: 1.65, y: 2.5, shadow: true });
  scene.add("n3", { shape: shapes.block({ label: "Support", w: 77, h: 40 }), x: -1.65, y: 5, shadow: true });
  scene.add("n4", { shape: shapes.block({ label: "Review", w: 68, h: 40 }), x: 1.65, y: 5, shadow: true });
  scene.link("e01", { from: "n0", to: "n1", anchor: "center", arrow: true, bend: 0 });
  scene.link("e02", { from: "n0", to: "n2", anchor: "center", arrow: true, bend: 0 });
  scene.link("e13", { from: "n1", to: "n3", anchor: "center", arrow: true, bend: 0 });
  scene.link("e24", { from: "n2", to: "n4", anchor: "center", arrow: true, bend: 0 });
}

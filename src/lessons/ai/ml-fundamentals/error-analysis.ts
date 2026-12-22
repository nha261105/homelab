import type { Lesson } from "../../../lib/types";

const draw = (cls = "", delay = 0) => ({ p: 1, from: { p: 0 }, cls, delay, dur: 380 });
const send = (follow: string, delay = 280, cls = "is-active") => ({ follow, at: 0.55, from: { at: 0.15, o: 0 }, o: 1, cls, delay, dur: 420 });

// 16 orders, row by row: North n0–n11, South s0–s3. "1" = late, "0" = on time
const truth = (id: string, i: number) => (id === "n" ? (i < 10 ? "1" : "0") : i < 2 ? "1" : "0");
// shown: 0 = actual labels only, 1 = predictions checked (✓ caught late order, ✗ missed one)
const grid = (id: "n" | "s", shown: boolean, delay = 0) => Object.fromEntries(Array.from({ length: id === "n" ? 12 : 4 }, (_, i) => {
  const late = truth(id, i) === "1", hit = id === "n" && i < 9;
  return [`${id}${i}`, shown && late
    ? { text: hit ? "✓" : "✗", cls: hit ? "is-good" : "is-bad", delay: delay + i * 30 }
    : { text: truth(id, i), cls: late ? "is-active" : "" }];
}));
const slice = (id: "n" | "s", shown: boolean, cls = "", delay = 640) => ({
  text: shown ? (id === "n" ? "recall 9/10 = 0.90" : "recall 0/2 = 0.00") : "recall ?",
  w: shown && id === "n" ? 198 : 0, cls, delay, o: shown ? 1 : 0.55,
});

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
  legend: [
    { cls: "acc", label: { vi: "đơn trễ / đang xem", en: "late order / in focus" } },
    { cls: "ac", label: { vi: "bắt được", en: "caught" } },
    { cls: "wa", label: { vi: "bỏ sót", en: "missed" } },
    { cls: "dim", label: { vi: "chưa tính", en: "not computed" } },
  ],
  steps: [
    {
      title: { vi: "Đọc metric toàn tập", en: "Read the aggregate metric" }, kind: "problem",
      body: { vi: "Có 16 đơn, 12 đơn trễ. Model bắt được chín, tạo Recall toàn tập 0,75.", en: "There are 16 orders, 12 of them late. The model catches nine for an overall recall of 0.75." },
      lines: [1], watch: { focus: "16 orders" }, verdict: "run", fit: "all",
      scene: {
        ...grid("n", false), ...grid("s", false), all: { cls: "is-active", w: 180, from: { w: 0 }, delay: 300, dur: 600 },
        barN: slice("n", false), barS: slice("s", false), supN: { o: 0 }, supS: { o: 0 }, more: { o: 0 },
      },
    },
    {
      title: { vi: "Tính theo vùng North", en: "Slice the northern region" }, kind: "concept",
      body: { vi: "North có 12 mẫu và 10 ca trễ. Chín ca được báo nên Recall là 0,9.", en: "North has twelve examples and ten late orders. Nine are flagged, giving recall 0.9." },
      lines: [3], watch: { focus: "North 9/10" }, verdict: "run", fit: "all",
      scene: {
        ...grid("n", true, 200), ...grid("s", false), all: { w: 180 },
        barN: slice("n", true, "is-active"), barS: slice("s", false), supN: { o: 0 }, supS: { o: 0 }, more: { o: 0 },
      },
    },
    {
      title: { vi: "Tính theo vùng South", en: "Slice the southern region" }, kind: "step",
      body: { vi: "South có bốn mẫu và hai ca trễ. Cả hai bị bỏ sót, Recall bằng 0 trong fixture.", en: "South has four examples and two late orders. Both are missed, so recall is zero in this fixture." },
      lines: [5], watch: { focus: "South 0/2" }, verdict: "run", fit: "all",
      scene: {
        ...grid("n", true), ...grid("s", true, 200), all: { w: 180 },
        barN: slice("n", true, "", 0), barS: slice("s", true, "is-bad"), supN: { o: 0 }, supS: { o: 0 }, more: { o: 0 },
      },
    },
    {
      title: { vi: "Đọc cả số mẫu và lỗi", en: "Read support alongside errors" }, kind: "answer",
      body: { vi: "Một mẫu nhỏ khiến metric dễ dao động. Ghi số mẫu và số ca dương tính, rồi đọc hai ca bị bỏ sót.", en: "A tiny slice yields a noisy score. Record sample count and positive support, then inspect both misses." },
      lines: [7], watch: { focus: "Support" }, verdict: "ac", fit: "all",
      scene: {
        ...grid("n", true), ...grid("s", true), all: { w: 180 },
        barN: slice("n", true, "", 0), barS: slice("s", true, "is-warn", 0),
        supN: { o: 1, from: { o: 0 }, delay: 300 }, supS: { o: 1, cls: "v-lt", from: { o: 0 }, delay: 640 }, more: { o: 0 },
      },
    },
    {
      title: { vi: "Quyết định thu dữ liệu gì", en: "Decide what data to collect" }, kind: "recap",
      body: { vi: "Chạy bảng slice rồi thêm dữ liệu South có nhãn trước khi đổi model hoặc Threshold.", en: "Run the slice report and collect more labeled southern examples before tuning the model or threshold." },
      lines: [9], watch: { focus: "Review" }, verdict: "ac", fit: "all",
      scene: {
        ...grid("n", true), ...grid("s", true), all: { w: 180 },
        barN: slice("n", true, "", 0), barS: slice("s", true, "is-warn", 0), supN: { o: 1 }, supS: { o: 1, cls: "v-lt" },
        more: { o: 1, cls: "is-active", from: { o: 0, s: 0.7 }, ease: "back" }, add: draw("", 280), label: send("add", 560),
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("all", { shape: shapes.bar({ maxW: 240, label: "all · recall 0.75" }), x: 0, y: 0, w: 180 });
  scene.add("total", { shape: shapes.pill({ text: "16 orders · 12 late" }), x: 0, y: -2 });
  scene.add("north", { shape: shapes.pill({ text: "North" }), x: -2.5, y: 1.6 });
  scene.add("south", { shape: shapes.pill({ text: "South" }), x: 2.5, y: 1.6 });
  for (let i = 0; i < 12; i++)
    scene.add(`n${i}`, { shape: shapes.block({ label: i < 10 ? "1" : "0" }), x: -4 + (i % 4), y: 4 + Math.floor(i / 4) * 2.2, shadow: true });
  for (let i = 0; i < 4; i++)
    scene.add(`s${i}`, { shape: shapes.block({ label: i < 2 ? "1" : "0" }), x: 2 + (i % 2), y: 4 + Math.floor(i / 2) * 2.2, shadow: true });
  scene.add("barN", { shape: shapes.bar({ maxW: 220, label: "recall ?" }), x: -2.5, y: 10.2, w: 0 });
  scene.add("barS", { shape: shapes.bar({ maxW: 220, label: "recall ?" }), x: 2.5, y: 10.2, w: 0 });
  scene.add("supN", { shape: shapes.pill({ text: "n=12 · positive=10" }), x: -2.5, y: 11.8, o: 0 });
  scene.add("supS", { shape: shapes.pill({ text: "n=4 · positive=2" }), x: 2.5, y: 11.8, o: 0 });
  scene.add("more", { shape: shapes.db({ title: "SOUTH DATA", label: "labeled" }), x: 6.7, y: 6.2, o: 0, shadow: true });
  scene.add("label", { shape: shapes.packet({ text: "+y" }), o: 0, at: 0.5 });
  scene.link("add", { from: "more", to: "s3", anchor: "center", arrow: true, bend: 0 });
}

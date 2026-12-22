import type { Lesson } from "../../../lib/types";

const draw = (cls = "", delay = 0) => ({ p: 1, from: { p: 0 }, cls, delay, dur: 380 });
const send = (follow: string, delay = 280, cls = "is-active") => ({ follow, at: 0.55, from: { at: 0.15, o: 0 }, o: 1, cls, delay, dur: 420 });

// nine customers: [pool x, pool y, split x, split y]. A–D train, E–F validation, G–I test
const SPOTS: Record<string, number[]> = {
  A: [-3.2, 0, -4.8, 0], B: [-1.6, 0, -3.2, 0], C: [0, 0, -4.8, 3], D: [1.6, 0, -3.2, 3], E: [3.2, 0, 0, 0],
  F: [-2.4, 3, 0, 3], G: [-0.8, 3, 3.2, 0], H: [0.8, 3, 4.8, 0], I: [2.4, 3, 4, 3],
};
// every customer (with both tickets) sits in exactly one set; `focus` lights one set
const split = (focus = "", cls = "is-active", move = false) => Object.fromEntries(Object.entries(SPOTS).map(([id, [px, py, x, y]], i) =>
  [id, { x, y, text: `${id} ×2`, cls: focus.includes(id) ? cls : "", ...(move ? { from: { x: px, y: py }, delay: i * 40, dur: 600, arc: 0.4 } : {}) }]));
const heads = (train = "train: 4 · 8", test = "test: 3 · 6") => ({ hTrain: { o: 1, text: train }, hVal: { o: 1 }, hTest: { o: 1, text: test } });

export const lesson: Lesson = {
  track: "ai", topic: "ml-fundamentals", slug: "train-validation-test",
  title: { vi: "Train, Validation và Test Split", en: "Train, validation, and test splits" },
  added: "2026-11-29",
  summary: { vi: "Mười tám ticket thuộc chín khách. Hai ticket của cùng khách phải đi chung nhóm.", en: "Eighteen tickets belong to nine customers. A customer's two tickets must stay together." },
  level: "basic", minutes: 8, time: "Python", memory: "scikit-learn Pipeline",
  goal: { vi: "Theo dõi Test 6.", en: "Follow Test 6." },
  codeLang: "Python",
  code: [
    "import numpy as np",
    "from sklearn.model_selection import GroupShuffleSplit",
    "from sklearn.pipeline import make_pipeline",
    "from sklearn.preprocessing import StandardScaler",
    "from sklearn.linear_model import LogisticRegression",
    "",
    "groups = np.repeat(np.arange(9), 2)",
    "x = np.tile([[1.0],[9.0]], (9,1)) + groups[:,None] * 0.2",
    "y = np.tile([0,1], 9)",
    "def split(indices, seed):",
    "    a,b = next(GroupShuffleSplit(test_size=1/3, random_state=seed)",
    "               .split(x[indices], y[indices], groups[indices]))",
    "    return indices[a], indices[b]",
    "dev,test = split(np.arange(len(x)), 7)",
    "train,val = split(dev, 9)",
    "for a,b in [(train,val),(train,test),(val,test)]:",
    "    assert set(groups[a]).isdisjoint(groups[b])",
    "model = make_pipeline(StandardScaler(), LogisticRegression()).fit(x[train], y[train])",
    "assert np.allclose(model[0].mean_, x[train].mean(axis=0))",
    "print(len(train), len(val), len(test), model.score(x[val],y[val]))",
    "print(\"held-out test\", model.score(x[test],y[test]))",
  ],
  watch: [{ key: "focus", label: { vi: "Đang đo", en: "Measured" } }],
  practice: [
    { src: "scikit-learn", name: "Common pitfalls and recommended practices", lv: "★☆☆", url: "https://scikit-learn.org/stable/common_pitfalls.html" },
  ],
  sceneOptions: { unit: 62 },
  legend: [
    { cls: "acc", label: { vi: "đang dùng", en: "in use" } },
    { cls: "ac", label: { vi: "Test giữ riêng", en: "held-out test" } },
    { cls: "wa", label: { vi: "rò rỉ", en: "leak" } },
    { cls: "dim", label: { vi: "chưa fit", en: "not fitted" } },
  ],
  steps: [
    {
      title: { vi: "Chia theo đơn vị độc lập", en: "Split by independent groups" }, kind: "problem",
      body: { vi: "Mười tám ticket thuộc chín khách. Hai ticket của cùng khách phải đi chung nhóm.", en: "Eighteen tickets belong to nine customers. A customer's two tickets must stay together." },
      lines: [7, 8, 9], watch: { focus: "18 tickets" }, verdict: "run", fit: "all",
      scene: {
        ...Object.fromEntries(Object.keys(SPOTS).map((id) => [id, { text: `${id} ×2`, cls: "is-active" }])),
        pipe: { text: "mean = ?", o: 0.58 }, pool: { o: 1 }, hTrain: { o: 0, text: "train: 4 · 8" }, hVal: { o: 0 }, hTest: { o: 0, text: "test: 3 · 6" },
        disjoint: { o: 0, text: "no shared customer" }, dup: { o: 0 },
      },
    },
    {
      title: { vi: "Chỉ fit trên Train", en: "Fit on training data only" }, kind: "concept",
      body: { vi: "Train có bốn khách và tám ticket. Pipeline chỉ học trung bình của StandardScaler từ tập này.", en: "Training contains four customers and eight tickets. The pipeline fits its scaler mean on this set alone." },
      lines: [15, 18, 19], watch: { focus: "Train 8" }, verdict: "run", fit: "all",
      scene: {
        ...split("ABCD", "is-active", true), ...heads(),
        pipe: { text: "train mean", cls: "is-active", delay: 700 }, pool: { o: 0 }, disjoint: { o: 0, text: "no shared customer" }, dup: { o: 0 },
        fit: draw("", 640), pFit: send("fit", 700),
      },
    },
    {
      title: { vi: "Đo khi chọn cấu hình", en: "Evaluate during model selection" }, kind: "step",
      body: { vi: "Validation có hai khách và bốn ticket. Dùng kết quả này nếu cần chọn cấu hình.", en: "Validation contains two customers and four tickets. Use its score when selecting configuration." },
      lines: [15, 20], watch: { focus: "Validation 4" }, verdict: "run", fit: "all",
      scene: {
        ...split("EF"), ...heads(),
        pipe: { text: "train mean" }, pool: { o: 0 }, disjoint: { o: 0, text: "no shared customer" }, dup: { o: 0 },
        fit: { p: 1 }, val: draw(), pVal: send("val"),
      },
    },
    {
      title: { vi: "Giữ Test tới cuối", en: "Hold test data until the end" }, kind: "answer",
      body: { vi: "Test có ba khách và sáu ticket. Assertion kiểm tra hai tập bất kỳ đều không trùng ID khách.", en: "Test contains three customers and six tickets. Assertions check that no pair of sets shares customers." },
      lines: [14, 16, 17, 21], watch: { focus: "Test 6" }, verdict: "ac", fit: "all",
      scene: {
        ...split("GHI", "is-good"), ...heads(),
        pipe: { text: "train mean" }, pool: { o: 0 },
        disjoint: { o: 1, text: "no shared customer", cls: "v-eq", from: { o: 0 }, delay: 700 }, dup: { o: 0 },
        fit: { p: 1 }, val: { p: 1 }, final: draw("v-eq", 200), pTest: send("final", 480),
      },
    },
    {
      title: { vi: "Thử làm hỏng cách chia", en: "Compare with a row split" }, kind: "recap",
      body: { vi: "Chạy ví dụ rồi thử tách ngẫu nhiên từng dòng. So các ID dùng chung và giải thích vì sao điểm có thể quá lạc quan.", en: "Run the example and try a random row split. Inspect shared customer IDs and explain why the score could be optimistic." },
      lines: [10, 11, 12, 16, 17], watch: { focus: "Group boundary" }, verdict: "ac", fit: "all",
      scene: {
        ...split(), ...heads("train: D's row 1", "test: D's row 2"),
        D: { x: -3.2, y: 3, text: "D ×1", cls: "is-bad", fx: "shake", delay: 640 }, pool: { o: 0 },
        dup: { o: 1, cls: "is-bad", from: { x: -3.2, o: 0 }, dur: 620, arc: 0.6 },
        pipe: { text: "train mean", cls: "is-warn", delay: 700 },
        disjoint: { o: 1, text: "row split: D leaks into test", cls: "v-lt", from: { o: 0 }, delay: 640 },
        fit: { p: 1 }, final: { p: 1, cls: "v-lt" },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  for (const [id, [x, y]] of Object.entries(SPOTS))
    scene.add(id, { shape: shapes.tile({ icon: "user", label: `${id} ×2` }), x, y, shadow: true });
  scene.add("dup", { shape: shapes.tile({ icon: "user", label: "D ×1" }), x: 5.6, y: 3, o: 0, shadow: true });
  scene.add("pipe", { shape: shapes.entity({ icon: "flow", title: "PIPELINE", label: "mean = ?", w: 170 }), x: -4.4, y: -6, shadow: true });
  scene.add("pool", { shape: shapes.pill({ text: "9 customers · 18 tickets" }), x: 0, y: -2.6 });
  scene.add("hTrain", { shape: shapes.pill({ text: "train: 4 · 8" }), x: -4, y: 5.2, o: 0 });
  scene.add("hVal", { shape: shapes.pill({ text: "val: 2 · 4" }), x: 0, y: 5.2, o: 0 });
  scene.add("hTest", { shape: shapes.pill({ text: "test: 3 · 6" }), x: 4, y: 5.2, o: 0 });
  scene.add("disjoint", { shape: shapes.pill({ text: "no shared customer" }), x: 2.5, y: -6, o: 0 });
  scene.add("pFit", { shape: shapes.packet({ text: "fit" }), o: 0, at: 0.5 });
  for (const id of ["pVal", "pTest"]) scene.add(id, { shape: shapes.packet({ text: "score" }), o: 0, at: 0.5 });
  scene.link("fit", { from: "B", to: "pipe", anchor: "center", arrow: true, bend: 0 });
  scene.link("val", { from: "pipe", to: "E", anchor: "center", arrow: true, bend: 0 });
  scene.link("final", { from: "pipe", to: "G", anchor: "center", arrow: true, bend: 0 });
}

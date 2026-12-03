import type { Lesson } from "../../../lib/types";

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
  steps: [
    {
      title: { vi: "Chia theo đơn vị độc lập", en: "Split by independent groups" }, kind: "problem",
      body: { vi: "Mười tám ticket thuộc chín khách. Hai ticket của cùng khách phải đi chung nhóm.", en: "Eighteen tickets belong to nine customers. A customer's two tickets must stay together." },
      lines: [7, 8, 9], watch: { focus: "18 tickets" }, verdict: "run", fit: "all",
      scene: {
        n0: { cls: "is-active" },
        n1: { o: 0.58 },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
      },
    },
    {
      title: { vi: "Chỉ fit trên Train", en: "Fit on training data only" }, kind: "concept",
      body: { vi: "Train có bốn khách và tám ticket. Pipeline chỉ học trung bình của StandardScaler từ tập này.", en: "Training contains four customers and eight tickets. The pipeline fits its scaler mean on this set alone." },
      lines: [15, 18, 19], watch: { focus: "Train 8" }, verdict: "run", fit: "all",
      scene: {
        n1: { cls: "is-active" },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        e01: { p: 1, from: { p: 0 }, dur: 500 },
      },
    },
    {
      title: { vi: "Đo khi chọn cấu hình", en: "Evaluate during model selection" }, kind: "step",
      body: { vi: "Validation có hai khách và bốn ticket. Dùng kết quả này nếu cần chọn cấu hình.", en: "Validation contains two customers and four tickets. Use its score when selecting configuration." },
      lines: [15, 20], watch: { focus: "Validation 4" }, verdict: "run", fit: "all",
      scene: {
        n2: { cls: "is-active" },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        e01: { p: 1 },
        e12: { p: 1, from: { p: 0 }, dur: 500 },
      },
    },
    {
      title: { vi: "Giữ Test tới cuối", en: "Hold test data until the end" }, kind: "answer",
      body: { vi: "Test có ba khách và sáu ticket. Assertion kiểm tra hai tập bất kỳ đều không trùng ID khách.", en: "Test contains three customers and six tickets. Assertions check that no pair of sets shares customers." },
      lines: [14, 16, 17, 21], watch: { focus: "Test 6" }, verdict: "ac", fit: "all",
      scene: {
        n3: { cls: "is-good" },
        n4: { o: 0.58 },
        e01: { p: 1 },
        e12: { p: 1 },
        e13: { p: 1, from: { p: 0 }, dur: 500 },
      },
    },
    {
      title: { vi: "Thử làm hỏng cách chia", en: "Compare with a row split" }, kind: "recap",
      body: { vi: "Chạy ví dụ rồi thử tách ngẫu nhiên từng dòng. So các ID dùng chung và giải thích vì sao điểm có thể quá lạc quan.", en: "Run the example and try a random row split. Inspect shared customer IDs and explain why the score could be optimistic." },
      lines: [10, 11, 12, 16, 17], watch: { focus: "Group boundary" }, verdict: "ac", fit: "all",
      scene: {
        n4: { cls: "is-good" },
        e01: { p: 1 },
        e12: { p: 1 },
        e13: { p: 1 },
        e34: { p: 1, from: { p: 0 }, dur: 500 },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("n0", { shape: shapes.block({ label: "18 tickets", w: 104, h: 40 }), x: 0, y: 0, shadow: true });
  scene.add("n1", { shape: shapes.block({ label: "Train 8", w: 77, h: 40 }), x: 0, y: 2.35, shadow: true });
  scene.add("n2", { shape: shapes.block({ label: "Validation 4", w: 122, h: 40 }), x: -1.65, y: 4.9, shadow: true });
  scene.add("n3", { shape: shapes.block({ label: "Test 6", w: 68, h: 40 }), x: 1.65, y: 4.9, shadow: true });
  scene.add("n4", { shape: shapes.block({ label: "Group boundary", w: 140, h: 40 }), x: 0, y: 7.35, shadow: true });
  scene.link("e01", { from: "n0", to: "n1", anchor: "center", arrow: true, bend: 0 });
  scene.link("e12", { from: "n1", to: "n2", anchor: "center", arrow: true, bend: 0 });
  scene.link("e13", { from: "n1", to: "n3", anchor: "center", arrow: true, bend: 0 });
  scene.link("e34", { from: "n3", to: "n4", anchor: "center", arrow: true, bend: 0 });
}

import type { Lesson } from "../../../lib/types";

/** A packet that flies the whole link and is gone on arrival. */
const fly = (link: string, text: string) => ({ follow: link, text, at: 0.95, from: { at: 0.14, o: 1 }, o: 0, dur: 520 });
const draw = (cls = "") => ({ p: 1, from: { p: 0 }, dur: 380, cls });
const v = (text: string, cls = "", delay = 0) => ({ text, cls, delay });
const score = (text: string, value: number, cls = "", delay = 640) => ({ text, cls, delay, w: value * 140, dur: 420 });

export const lesson: Lesson = {
  track: "ai", topic: "embeddings", slug: "cosine",
  title: { vi: "Cosine Similarity", en: "Cosine similarity" },
  added: "2026-11-29",
  summary: { vi: "Query hướng dọc trục thứ nhất. Hai Document Vector có hướng (0,8; 0,6) và (0; 1).", en: "The query lies on the first axis. The document vectors point along (0.8, 0.6) and (0, 1)." },
  level: "medium", minutes: 8, time: "Python", memory: "NumPy Vector Scores",
  goal: { vi: "Theo dõi 0.8 > 0.", en: "Follow 0.8 > 0." },
  codeLang: "Python",
  code: [
    "import numpy as np",
    "query=np.array([1.,0.])",
    "docs=np.array([[.8,.6],[0.,1.]])",
    "def cosine(q,items):",
    "    return items @ q / (np.linalg.norm(items,axis=1)*np.linalg.norm(q))",
    "base=cosine(query,docs)",
    "docs[0]*=3",
    "scaled=cosine(query,docs)",
    "print(base.round(2).tolist(),scaled.round(2).tolist())",
    "assert np.allclose(base,scaled)",
  ],
  watch: [{ key: "focus", label: { vi: "Retrieval", en: "Retrieval" } }],
  practice: [
    { src: "scikit-learn", name: "cosine_similarity", lv: "★☆☆", url: "https://scikit-learn.org/stable/modules/generated/sklearn.metrics.pairwise.cosine_similarity.html" },
  ],
  sceneOptions: { unit: 62 },
  entrance: ["q", "A", "B"],
  steps: [
    {
      title: { vi: "Bắt đầu từ Query Vector", en: "Start with the query vector" }, kind: "problem",
      body: { vi: "Query hướng dọc trục thứ nhất. Hai Document Vector có hướng (0,8; 0,6) và (0; 1).", en: "The query lies on the first axis. The document vectors point along (0.8, 0.6) and (0, 1)." },
      lines: [1], watch: { focus: "Q = [1,0]" }, verdict: "run", fit: "all",
      scene: {
        q0: v("1", "is-active"), q1: v("0", "is-active"), a0: v(".8"), a1: v(".6"), b0: v("0"), b1: v("1"),
        da: v("—"), db: v("—"), nq: v("—"), na: v("—"), nb: v("—"), sa: score("—", 0, "", 0), sb: score("—", 0, "", 0),
      },
    },
    {
      title: { vi: "Đo thành phần cùng hướng", en: "Measure directional agreement" }, kind: "concept",
      body: { vi: "Tích vô hướng với Query cho 0,8 và 0. Vector thứ hai vuông góc với Query.", en: "Dot products with the query are 0.8 and 0. The second vector is orthogonal to the query." },
      lines: [3], watch: { focus: "Dot product" }, verdict: "run", fit: "all",
      scene: {
        q0: v("1", "is-active"), q1: v("0", "is-active"), a0: v(".8", "is-active"), a1: v(".6"), b0: v("0", "is-active"), b1: v("1"),
        da: v("0.8", "is-active", 520), db: v("0", "is-active", 520), nq: v("—"), na: v("—"), nb: v("—"), sa: score("—", 0, "", 0), sb: score("—", 0, "", 0),
        qa: draw(), qb: draw(), ad: draw(), bd: draw(), pa: fly("qa", "[1,0]"), pb: fly("qb", "[1,0]"),
      },
    },
    {
      title: { vi: "Chia cho hai độ dài", en: "Divide by both vector lengths" }, kind: "step",
      body: { vi: "Cả ba Vector ban đầu đều dài 1, nên hai Cosine Score giữ nguyên. Vector 0 cần được xử lý riêng.", en: "All three original vectors have length one, so cosine scores stay unchanged. Zero vectors require separate handling." },
      lines: [5], watch: { focus: "Norms" }, verdict: "run", fit: "all",
      scene: {
        q0: v("1"), q1: v("0"), a0: v(".8"), a1: v(".6"), b0: v("0"), b1: v("1"),
        da: v("0.8"), db: v("0"), nq: v("1", "is-active", 200), na: v("1", "is-active", 320), nb: v("1", "is-active", 440),
        sa: score("0.8", 0.8, "is-active"), sb: score("0", 0, "", 760),
        qa: { p: 1 }, qb: { p: 1 }, ad: { p: 1 }, bd: { p: 1 },
      },
    },
    {
      title: { vi: "Nhân độ dài rồi so lại", en: "Rescale and compare again" }, kind: "answer",
      body: { vi: "Nhân Document 1 với 3. Dot product tăng nhưng mẫu số tăng cùng tỷ lệ, nên điểm vẫn 0,8.", en: "Multiply document one by three. Its dot product grows, but the denominator grows by the same factor, so the score stays 0.8." },
      lines: [8], watch: { focus: "0.8 > 0" }, verdict: "ac", fit: "all",
      scene: {
        q0: v("1"), q1: v("0"), a0: { text: "2.4", cls: "is-active", delay: 120, fx: "hop" }, a1: { text: "1.8", cls: "is-active", delay: 200, fx: "hop" }, b0: v("0"), b1: v("1"),
        mul: { o: 1, from: { o: 0 } }, da: v("2.4", "is-warn", 420), db: v("0"), nq: v("1"), na: v("3", "is-warn", 640), nb: v("1"),
        sa: score("0.8", 0.8, "is-good", 900), sb: score("0", 0, "", 0),
        qa: draw(), qb: { p: 1 }, ad: draw(), bd: { p: 1 }, pa: fly("qa", "[1,0]"),
      },
    },
    {
      title: { vi: "Đọc điểm như độ giống hướng", en: "Interpret scores as direction" }, kind: "recap",
      body: { vi: "Chạy script rồi xoay Query sang (0; 1). Kiểm tra Document nào lên đầu.", en: "Run the script and rotate the query to (0, 1). Check which document ranks first." },
      lines: [10], watch: { focus: "Nearest first" }, verdict: "ac", fit: "all",
      scene: {
        q0: v("0", "is-active"), q1: v("1", "is-active"), a0: v("2.4"), a1: v("1.8"), b0: v("0"), b1: v("1"),
        da: v("1.8", "", 520), db: v("1", "is-active", 520), nq: v("1"), na: v("3"), nb: v("1"),
        sa: score("0.6", 0.6), sb: score("1.0", 1, "is-good", 900),
        qa: draw(), qb: draw(), ad: { p: 1 }, bd: { p: 1 }, pa: fly("qa", "[0,1]"), pb: fly("qb", "[0,1]"),
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  const cell = (id: string, x: number, y: number) => scene.add(id, { shape: shapes.block({ label: "—", w: 54, h: 40 }), x, y, shadow: true });
  const bar = (id: string, y: number) => scene.add(id, { shape: shapes.bar({ maxW: 140, label: "—" }), x: 4, y, w: 0 });
  const head = (id: string, text: string, x: number) => scene.add(id, { shape: shapes.pill({ text }), x, y: -2.4 });
  scene.add("q", { shape: shapes.tile({ icon: "prompt", label: "query" }), x: -4.6, y: 0, shadow: true });
  scene.add("A", { shape: shapes.tile({ icon: "doc", label: "Doc A" }), x: -4.6, y: 4.6, shadow: true });
  scene.add("B", { shape: shapes.tile({ icon: "doc", label: "Doc B" }), x: -4.6, y: 7.8, shadow: true });
  cell("q0", -3.2, 0); cell("q1", -2.2, 0); cell("nq", 1.8, 0);
  cell("a0", -3.2, 4.6); cell("a1", -2.2, 4.6); cell("da", 0.4, 4.6); cell("na", 1.8, 4.6);
  cell("b0", -3.2, 7.8); cell("b1", -2.2, 7.8); cell("db", 0.4, 7.8); cell("nb", 1.8, 7.8);
  bar("sa", 4.6); bar("sb", 7.8);
  head("h1", "x₁", -3.2); head("h2", "x₂", -2.2); head("hd", "q·d", 0.4); head("hn", "‖v‖", 1.8); head("hs", "cos", 4);
  scene.add("mul", { shape: shapes.pill({ text: "docs[0] *= 3" }), x: -3.4, y: 2.3, o: 0 });

  scene.link("qa", { from: "q1", to: "da", anchor: "center", arrow: true, bend: 0 });
  scene.link("qb", { from: "q1", to: "db", anchor: "center", arrow: true, bend: 0.08 });
  scene.link("ad", { from: "a1", to: "da", anchor: "center", arrow: true, bend: 0 });
  scene.link("bd", { from: "b1", to: "db", anchor: "center", arrow: true, bend: 0 });
  scene.add("pa", { shape: shapes.packet({ text: "[1,0]", icon: "vector" }), x: -2.2, y: 0, o: 0 });
  scene.add("pb", { shape: shapes.packet({ text: "[1,0]", icon: "vector" }), x: -2.2, y: 0, o: 0 });
}

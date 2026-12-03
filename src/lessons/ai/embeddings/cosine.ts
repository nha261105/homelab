import type { Lesson } from "../../../lib/types";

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
  steps: [
    {
      title: { vi: "Bắt đầu từ Query Vector", en: "Start with the query vector" }, kind: "problem",
      body: { vi: "Query hướng dọc trục thứ nhất. Hai Document Vector có hướng (0,8; 0,6) và (0; 1).", en: "The query lies on the first axis. The document vectors point along (0.8, 0.6) and (0, 1)." },
      lines: [1], watch: { focus: "Q = [1,0]" }, verdict: "run", fit: "all",
      scene: {
        n0: { text: "1", cls: "is-active" },
        n1: { text: "0", cls: "is-active" },
        n2: { text: "—", cls: "is-active" },
        n3: { text: "—", cls: "is-active" },
        n4: { text: "—", cls: "is-active" },
        n5: { text: "—", cls: "is-active" },
      },
    },
    {
      title: { vi: "Đo thành phần cùng hướng", en: "Measure directional agreement" }, kind: "concept",
      body: { vi: "Tích vô hướng với Query cho 0,8 và 0. Vector thứ hai vuông góc với Query.", en: "Dot products with the query are 0.8 and 0. The second vector is orthogonal to the query." },
      lines: [3], watch: { focus: "Dot product" }, verdict: "run", fit: "all",
      scene: {
        n0: { text: "1", cls: "" },
        n1: { text: "0", cls: "is-active" },
        n2: { text: "0.8", cls: "is-active" },
        n3: { text: "0", cls: "is-active" },
        n4: { text: "—", cls: "" },
        n5: { text: "—", cls: "" },
      },
    },
    {
      title: { vi: "Chia cho hai độ dài", en: "Divide by both vector lengths" }, kind: "step",
      body: { vi: "Cả ba Vector ban đầu đều dài 1, nên hai Cosine Score giữ nguyên. Vector 0 cần được xử lý riêng.", en: "All three original vectors have length one, so cosine scores stay unchanged. Zero vectors require separate handling." },
      lines: [5], watch: { focus: "Norms" }, verdict: "run", fit: "all",
      scene: {
        n0: { text: "1", cls: "" },
        n1: { text: "0", cls: "" },
        n2: { text: "0.8", cls: "is-active" },
        n3: { text: "0", cls: "" },
        n4: { text: "1", cls: "is-active" },
        n5: { text: "1", cls: "is-active" },
      },
    },
    {
      title: { vi: "Nhân độ dài rồi so lại", en: "Rescale and compare again" }, kind: "answer",
      body: { vi: "Nhân Document 1 với 3. Dot product tăng nhưng mẫu số tăng cùng tỷ lệ, nên điểm vẫn 0,8.", en: "Multiply document one by three. Its dot product grows, but the denominator grows by the same factor, so the score stays 0.8." },
      lines: [8], watch: { focus: "0.8 > 0" }, verdict: "ac", fit: "all",
      scene: {
        n0: { text: "1", cls: "" },
        n1: { text: "0", cls: "" },
        n2: { text: "0.8", cls: "" },
        n3: { text: "0", cls: "is-active" },
        n4: { text: "3", cls: "is-good" },
        n5: { text: "1", cls: "" },
      },
    },
    {
      title: { vi: "Đọc điểm như độ giống hướng", en: "Interpret scores as direction" }, kind: "recap",
      body: { vi: "Chạy script rồi xoay Query sang (0; 1). Kiểm tra Document nào lên đầu.", en: "Run the script and rotate the query to (0, 1). Check which document ranks first." },
      lines: [10], watch: { focus: "Nearest first" }, verdict: "ac", fit: "all",
      scene: {
        n0: { text: "1", cls: "" },
        n1: { text: "0", cls: "" },
        n2: { text: "0.8", cls: "" },
        n3: { text: "0", cls: "" },
        n4: { text: "3", cls: "is-active" },
        n5: { text: "1", cls: "" },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("n0", { shape: shapes.block({ label: "1", sub: "Q₁", w: 92, h: 40 }), x: -1.63, y: 0.0, shadow: true });
  scene.add("n1", { shape: shapes.block({ label: "0", sub: "Q₂", w: 92, h: 40 }), x: 0.0, y: 0.0, shadow: true });
  scene.add("n2", { shape: shapes.block({ label: "—", sub: "Doc A", w: 92, h: 40 }), x: 1.63, y: 0.0, shadow: true });
  scene.add("n3", { shape: shapes.block({ label: "—", sub: "Doc B", w: 92, h: 40 }), x: -1.63, y: 3.13, shadow: true });
  scene.add("n4", { shape: shapes.block({ label: "—", sub: "‖A‖", w: 92, h: 40 }), x: 0.0, y: 3.13, shadow: true });
  scene.add("n5", { shape: shapes.block({ label: "—", sub: "‖B‖", w: 92, h: 40 }), x: 1.63, y: 3.13, shadow: true });
}

import type { Lesson } from "../../../lib/types";

export const lesson: Lesson = {
  track: "ai", topic: "attention", slug: "self-attention",
  title: { vi: "Self-Attention từng bước", en: "Self-attention step by step" },
  added: "2026-11-29",
  summary: { vi: "Fixture có ba Token, mỗi dòng của Q, K, V có hai chiều. Đây là một head nhìn toàn chuỗi.", en: "The fixture has three tokens and two dimensions in each row of Q, K, and V. One head attends over the whole sequence." },
  level: "medium", minutes: 8, time: "Python", memory: "NumPy Q/K/V",
  goal: { vi: "Đọc Shape và trọng số của head.", en: "Inspect the attention head’s shapes and weights." },
  codeLang: "Python",
  code: [
    "import numpy as np",
    "q = np.array([[1,0],[0,1],[1,1]], dtype=float)",
    "k = q.copy()",
    "v = np.array([[2,0],[0,2],[3,3]])",
    "scores = q @ k.T / np.sqrt(k.shape[1])",
    "scores -= scores.max(axis=1, keepdims=True)",
    "weights = np.exp(scores)",
    "weights /= weights.sum(axis=1, keepdims=True)",
    "out = weights @ v",
    "print(q.shape, scores.shape, weights.shape, out.shape)",
    "print(weights[0].round(3).tolist(), out[0].round(3).tolist())",
    "assert np.allclose(weights.sum(axis=1), 1)",
  ],
  watch: [{ key: "focus", label: { vi: "Tensor / State", en: "Tensor / state" } }],
  practice: [
    { src: "Vaswani et al.", name: "Attention Is All You Need", lv: "★☆☆", url: "https://arxiv.org/abs/1706.03762" },
  ],
  sceneOptions: { unit: 62 },
  steps: [
    {
      title: { vi: "Ba Token và các phép chiếu", en: "Three tokens and projections" }, kind: "problem",
      body: { vi: "Fixture có ba Token, mỗi dòng của Q, K, V có hai chiều. Đây là một head nhìn toàn chuỗi.", en: "The fixture has three tokens and two dimensions in each row of Q, K, and V. One head attends over the whole sequence." },
      lines: [2, 3, 4], watch: { focus: "3 tokens" }, verdict: "run", fit: "all",
      scene: {
        n0: { text: "1", cls: "is-active" },
        n1: { text: "0", cls: "is-active" },
        n2: { text: "—", cls: "is-active" },
        n3: { text: "Q", cls: "is-active" },
        n4: { text: "3×2", cls: "is-active" },
        n5: { text: "—", cls: "is-active" },
      },
    },
    {
      title: { vi: "Nhân Query với Key", en: "Multiply queries by keys" }, kind: "concept",
      body: { vi: "Q nhân với K chuyển vị cho ma trận 3×3. Chia cho căn 2 trước khi áp dụng Softmax.", en: "Q times transposed K gives a 3×3 matrix. Divide by square root of two before softmax." },
      lines: [5], watch: { focus: "Q K V 3×2" }, verdict: "run", fit: "all",
      scene: {
        n0: { text: "0.707", cls: "is-active" },
        n1: { text: "0", cls: "is-active" },
        n2: { text: "0.707", cls: "is-active" },
        n3: { text: "Scores", cls: "is-active" },
        n4: { text: "3×3", cls: "is-active" },
        n5: { text: "—", cls: "" },
      },
    },
    {
      title: { vi: "Chuẩn hóa từng hàng", en: "Normalize each row" }, kind: "step",
      body: { vi: "Softmax cho hàng đầu xấp xỉ 0,401; 0,198; 0,401. Trừ max mỗi hàng giúp ổn định số học.", en: "The first softmax row is approximately 0.401, 0.198, 0.401. Subtracting the row maximum improves numerical stability." },
      lines: [6, 7, 8], watch: { focus: "Weights 3×3" }, verdict: "run", fit: "all",
      scene: {
        n0: { text: "0.401", cls: "is-active" },
        n1: { text: "0.198", cls: "is-active" },
        n2: { text: "0.401", cls: "is-active" },
        n3: { text: "W", cls: "is-active" },
        n4: { text: "3×3", cls: "" },
        n5: { text: "1", cls: "is-active" },
      },
    },
    {
      title: { vi: "Trộn các Value theo trọng số", en: "Mix values using their weights" }, kind: "answer",
      body: { vi: "Nhân weights với V tạo lại ba dòng, hai chiều mỗi dòng. Output hàng đầu xấp xỉ (2,006; 1,599).", en: "Multiplying the weights by V produces three two-dimensional rows. The first output row is approximately (2.006, 1.599)." },
      lines: [9, 10, 11], watch: { focus: "Output 3×2" }, verdict: "ac", fit: "all",
      scene: {
        n0: { text: "2.006", cls: "is-good" },
        n1: { text: "1.599", cls: "is-good" },
        n2: { text: "—", cls: "is-good" },
        n3: { text: "Y", cls: "is-good" },
        n4: { text: "3×2", cls: "is-good" },
        n5: { text: "1", cls: "" },
      },
    },
    {
      title: { vi: "Kiểm tra Shape và tổng", en: "Verify shapes and row sums" }, kind: "recap",
      body: { vi: "Chạy NumPy, kiểm tra tổng hàng gần 1. Decoder tự hồi quy còn cần mask để loại Token ở tương lai.", en: "Run NumPy and verify each row sums to roughly one. An autoregressive decoder also needs a mask to exclude future tokens." },
      lines: [8, 12], watch: { focus: "Row sum = 1" }, verdict: "ac", fit: "all",
      scene: {
        n0: { text: "0.401", cls: "is-good" },
        n1: { text: "0.198", cls: "is-good" },
        n2: { text: "0.401", cls: "is-good" },
        n3: { text: "W", cls: "is-good" },
        n4: { text: "3×3", cls: "is-good" },
        n5: { text: "1", cls: "" },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("n0", { shape: shapes.block({ label: "1", sub: "col 1", w: 92, h: 40 }), x: -1.63, y: 0.0, shadow: true });
  scene.add("n1", { shape: shapes.block({ label: "0", sub: "col 2", w: 92, h: 40 }), x: 0.0, y: 0.0, shadow: true });
  scene.add("n2", { shape: shapes.block({ label: "—", sub: "col 3", w: 92, h: 40 }), x: 1.63, y: 0.0, shadow: true });
  scene.add("n3", { shape: shapes.block({ label: "Q", sub: "tensor", w: 92, h: 40 }), x: -1.63, y: 3.13, shadow: true });
  scene.add("n4", { shape: shapes.block({ label: "3×2", sub: "shape", w: 92, h: 40 }), x: 0.0, y: 3.13, shadow: true });
  scene.add("n5", { shape: shapes.block({ label: "—", sub: "W row sum", w: 92, h: 40 }), x: 1.63, y: 3.13, shadow: true });
}

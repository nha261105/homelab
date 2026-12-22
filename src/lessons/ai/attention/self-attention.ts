import type { Lesson } from "../../../lib/types";

// Three tokens: q = k = [1,0], [0,1], [1,1]; v = [2,0], [0,2], [3,3].
const blank = [["·", "·", "·"], ["·", "·", "·"], ["·", "·", "·"]];
const scores = [[".707", "0", ".707"], ["0", ".707", ".707"], [".707", ".707", "1.414"]];
const weights = [[".401", ".198", ".401"], [".198", ".401", ".401"], [".248", ".248", ".503"]];
const values = [["2", "0"], ["0", "2"], ["3", "3"]];
const output = [["2.006", "1.599"], ["1.599", "2.006"], ["2.007", "2.007"]];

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
  entrance: ["t0", "t1", "t2", "g00", "g11", "g22", "v00", "v11", "v21"],
  legend: [
    { cls: "acc", label: { vi: "hàng Query đang đọc", en: "query row in focus" } },
    { cls: "ac", label: { vi: "kết quả đã kiểm", en: "computed result" } },
    { cls: "dim", label: { vi: "Token tương lai cần mask", en: "future token to mask" } },
  ],
  steps: [
    {
      title: { vi: "Ba Token và các phép chiếu", en: "Three tokens and projections" }, kind: "problem",
      body: { vi: "Fixture có ba Token, mỗi dòng của Q, K, V có hai chiều. Đây là một head nhìn toàn chuỗi.", en: "The fixture has three tokens and two dimensions in each row of Q, K, and V. One head attends over the whole sequence." },
      lines: [2, 3, 4], watch: { focus: "3 tokens" }, verdict: "run", fit: "all",
      scene: {
        ...frame(["Q = K", "scores", "Σ", "V"], blank, ["·", "·", "·"], values),
        t0: { cls: "is-active" }, t1: { cls: "is-active" }, t2: { cls: "is-active" },
        ...rowCls("v", 0, "is-active", 2), ...rowCls("v", 1, "is-active", 2), ...rowCls("v", 2, "is-active", 2),
      },
    },
    {
      title: { vi: "Nhân Query với Key", en: "Multiply queries by keys" }, kind: "concept",
      body: { vi: "Q nhân với K chuyển vị cho ma trận 3×3. Chia cho căn 2 trước khi áp dụng Softmax.", en: "Q times transposed K gives a 3×3 matrix. Divide by square root of two before softmax." },
      lines: [5], watch: { focus: "Q K V 3×2" }, verdict: "run", fit: "all",
      scene: {
        ...frame(["Q = K", "Q·Kᵀ/√2", "Σ", "V"], scores, ["·", "·", "·"], values),
        t0: { cls: "is-active" },
        a0: { p: 1, from: { p: 0 }, dur: 280 }, a1: { p: 1, from: { p: 0 }, dur: 280 }, a2: { p: 1, from: { p: 0 }, dur: 280 },
        pQ: { follow: "a0", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, delay: 280, dur: 340 },
        ...rowText("g", 0, scores[0], "is-active", 380), ...rowText("g", 1, scores[1], "", 520), ...rowText("g", 2, scores[2], "", 660),
      },
    },
    {
      title: { vi: "Chuẩn hóa từng hàng", en: "Normalize each row" }, kind: "step",
      body: { vi: "Softmax cho hàng đầu xấp xỉ 0,401; 0,198; 0,401. Trừ max mỗi hàng giúp ổn định số học.", en: "The first softmax row is approximately 0.401, 0.198, 0.401. Subtracting the row maximum improves numerical stability." },
      lines: [6, 7, 8], watch: { focus: "Weights 3×3" }, verdict: "run", fit: "all",
      scene: {
        ...frame(["Q = K", "softmax W", "Σ", "V"], weights, ["1", "1", "1"], values),
        t0: { cls: "is-active" },
        a0: { p: 1 }, a1: { p: 1 }, a2: { p: 1 },
        ...rowText("g", 0, weights[0], "is-active", 280), ...rowText("g", 1, weights[1], "", 420), ...rowText("g", 2, weights[2], "", 560),
        s0: { text: "1", cls: "is-active", delay: 900 }, s1: { text: "1", delay: 900 }, s2: { text: "1", delay: 900 },
      },
    },
    {
      title: { vi: "Trộn các Value theo trọng số", en: "Mix values using their weights" }, kind: "answer",
      body: { vi: "Nhân weights với V tạo lại ba dòng, hai chiều mỗi dòng. Output hàng đầu xấp xỉ (2,006; 1,599).", en: "Multiplying the weights by V produces three two-dimensional rows. The first output row is approximately (2.006, 1.599)." },
      lines: [9, 10, 11], watch: { focus: "Output 3×2" }, verdict: "ac", fit: "all",
      scene: {
        ...frame(["Q = K", "softmax W", "Σ", "Y = W·V"], weights, ["1", "1", "1"], output),
        t0: { cls: "is-active" },
        a0: { p: 1 }, a1: { p: 1 }, a2: { p: 1 },
        ...rowCls("g", 0, "is-active", 3),
        m0: { p: 1, from: { p: 0 }, dur: 280 }, m1: { p: 1, from: { p: 0 }, dur: 280 }, m2: { p: 1, from: { p: 0 }, dur: 280 },
        pV: { follow: "m0", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, delay: 280, dur: 340 },
        ...rowText("v", 0, output[0], "is-good", 640), ...rowText("v", 1, output[1], "", 780), ...rowText("v", 2, output[2], "", 900),
      },
    },
    {
      title: { vi: "Kiểm tra Shape và tổng", en: "Verify shapes and row sums" }, kind: "recap",
      body: { vi: "Chạy NumPy, kiểm tra tổng hàng gần 1. Decoder tự hồi quy còn cần mask để loại Token ở tương lai.", en: "Run NumPy and verify each row sums to roughly one. An autoregressive decoder also needs a mask to exclude future tokens." },
      lines: [8, 12], watch: { focus: "Row sum = 1" }, verdict: "ac", fit: "all",
      scene: {
        ...frame(["Q = K", "W · mask?", "Σ", "Y = W·V"], weights, ["1", "1", "1"], output),
        a0: { p: 1 }, a1: { p: 1 }, a2: { p: 1 }, m0: { p: 1 }, m1: { p: 1 }, m2: { p: 1 },
        s0: { text: "1", cls: "is-good", delay: 280 }, s1: { text: "1", cls: "is-good", delay: 380 }, s2: { text: "1", cls: "is-good", delay: 480 },
        g01: { text: ".198", cls: "is-out", delay: 900 }, g02: { text: ".401", cls: "is-out", delay: 900 }, g12: { text: ".401", cls: "is-out", delay: 900 },
      },
    },
  ],
};

function rowText(prefix: string, r: number, texts: string[], cls: string, delay: number) {
  return Object.fromEntries(texts.map((text, c) => [`${prefix}${r}${c}`, { text, cls, delay }]));
}

function rowCls(prefix: string, r: number, cls: string, n: number) {
  const texts = prefix === "v" ? values[r] : weights[r];
  return Object.fromEntries(Array.from({ length: n }, (_, c) => [`${prefix}${r}${c}`, { text: texts[c], cls }]));
}

// Every changing text of a step: column headers, the 3×3 matrix, row sums and the right-hand 3×2 matrix.
function frame(heads: string[], grid: string[][], sums: string[], right: string[][]) {
  const out: Record<string, { text: string }> = {};
  heads.forEach((text, i) => (out[`h${i}`] = { text }));
  grid.forEach((row, r) => row.forEach((text, c) => (out[`g${r}${c}`] = { text })));
  sums.forEach((text, r) => (out[`s${r}`] = { text }));
  right.forEach((row, r) => row.forEach((text, c) => (out[`v${r}${c}`] = { text })));
  return out;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  const headX = [-4.5, -0.3, 2.3, 5.6];
  ["Q = K", "scores", "Σ", "V"].forEach((text, i) => scene.add(`h${i}`, { shape: shapes.pill({ text }), x: headX[i], y: -2.6 }));
  ["[1,0]", "[0,1]", "[1,1]"].forEach((label, r) => {
    const y = r * 3.5, cellY = y - 0.26;
    scene.add(`t${r}`, { shape: shapes.tile({ icon: "token", label }), x: -4.5, y, shadow: true });
    [-1.5, -0.3, 0.9].forEach((x, c) => scene.add(`g${r}${c}`, { shape: shapes.block({ label: "·", w: 66, h: 40 }), x, y: cellY, shadow: true }));
    scene.add(`s${r}`, { shape: shapes.block({ label: "·", w: 54, h: 40 }), x: 2.3, y: cellY, shadow: true });
    [5, 6.2].forEach((x, c) => scene.add(`v${r}${c}`, { shape: shapes.block({ label: values[r][c], w: 66, h: 40 }), x, y: cellY, shadow: true }));
    scene.link(`a${r}`, { from: `t${r}`, to: `g${r}0`, anchor: "center", arrow: true, bend: 0 });
    scene.link(`m${r}`, { from: `s${r}`, to: `v${r}0`, anchor: "center", arrow: true, bend: 0 });
  });
  scene.add("pQ", { shape: shapes.packet({ text: "q" }), x: 0, y: 0, o: 0, at: 0.5 });
  scene.add("pV", { shape: shapes.packet({ text: "×V" }), x: 0, y: 0, o: 0, at: 0.5 });
}

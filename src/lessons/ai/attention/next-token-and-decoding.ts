import type { Lesson } from "../../../lib/types";

export const lesson: Lesson = {
  track: "ai", topic: "attention", slug: "next-token-and-decoding",
  title: { vi: "Next-Token Prediction và Decoding", en: "Next-token prediction and decoding" },
  added: "2026-11-29",
  summary: { vi: "Fixture cố định Logits 2, 1, 0 cho delivered, pending và EOS để tách riêng bước Decoding.", en: "The fixture fixes logits at 2, 1, and 0 for delivered, pending, and EOS to isolate decoding." },
  level: "medium", minutes: 8, time: "Python", memory: "Seeded Sampling",
  goal: { vi: "Theo dõi Sample 4 max.", en: "Follow Sample 4 max." },
  codeLang: "Python",
  code: [
    "import numpy as np",
    "labels = [\"delivered\", \"pending\", \"&lt;eos&gt;\"]",
    "logits = np.array([2.,1.,0.])",
    "def probabilities(temperature):",
    "    z=(logits-logits.max())/temperature",
    "    weight=np.exp(z)",
    "    return weight/weight.sum()",
    "for t in (.5,2.0):",
    "    print(t, probabilities(t).round(3).tolist())",
    "rng = np.random.default_rng(7)",
    "tokens = [\"order\",\"is\"]",
    "for _ in range(4):",
    "    token = rng.choice(labels,p=probabilities(2.0))",
    "    if token == \"&lt;eos&gt;\": break",
    "    tokens.append(str(token))",
    "print(\"greedy:\",labels[int(logits.argmax())], \"sample:\",tokens)",
  ],
  watch: [{ key: "focus", label: { vi: "Tensor / State", en: "Tensor / state" } }],
  practice: [
    { src: "Hugging Face", name: "LLM Course: Introduction", lv: "★☆☆", url: "https://huggingface.co/learn/llm-course/chapter1/1" },
  ],
  sceneOptions: { unit: 62 },
  steps: [
    {
      title: { vi: "Nhìn phân phối Token kế tiếp", en: "Inspect next-token scores" }, kind: "problem",
      body: { vi: "Fixture cố định Logits 2, 1, 0 cho delivered, pending và EOS để tách riêng bước Decoding.", en: "The fixture fixes logits at 2, 1, and 0 for delivered, pending, and EOS to isolate decoding." },
      lines: [2, 3], watch: { focus: "3 logits" }, verdict: "run", fit: "all",
      scene: {
        n0: { cls: "is-active" },
        n1: { o: 0.58 },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
      },
    },
    {
      title: { vi: "Dồn xác suất với nhiệt độ thấp", en: "Concentrate probability at low temperature" }, kind: "concept",
      body: { vi: "Temperature 0,5 tăng chênh lệch sau chia, nên Token đầu chiếm tỷ lệ lớn hơn.", en: "Temperature 0.5 widens the scaled gaps, concentrating more probability on the first token." },
      lines: [4, 5, 6, 8, 9], watch: { focus: "T=0.5" }, verdict: "run", fit: "all",
      scene: {
        n1: { cls: "is-active" },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        e01: { p: 1, from: { p: 0 }, dur: 500 },
      },
    },
    {
      title: { vi: "Làm phân phối phẳng hơn", en: "Flatten the distribution" }, kind: "step",
      body: { vi: "Temperature 2,0 cho phân phối phẳng hơn. Thứ tự điểm không đổi, nên Greedy vẫn chọn delivered.", en: "Temperature 2.0 flattens the probabilities. Score ordering stays the same, so greedy decoding still picks delivered." },
      lines: [5, 9, 16], watch: { focus: "T=2.0" }, verdict: "run", fit: "all",
      scene: {
        n2: { cls: "is-active" },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        e01: { p: 1 },
        e12: { p: 1, from: { p: 0 }, dur: 500 },
      },
    },
    {
      title: { vi: "Lấy mẫu và xét điều kiện dừng", en: "Sample and apply stop conditions" }, kind: "answer",
      body: { vi: "Seed 7 giúp tái hiện lượt lấy mẫu. Dừng ở EOS hoặc sau tối đa bốn lượt.", en: "Seed 7 makes sampling reproducible. Stop at EOS or after at most four draws." },
      lines: [10, 12, 13, 14], watch: { focus: "Sample 4 max" }, verdict: "ac", fit: "all",
      scene: {
        n3: { cls: "is-good" },
        n4: { o: 0.58 },
        e01: { p: 1 },
        e12: { p: 1 },
        e23: { p: 1, from: { p: 0 }, dur: 500 },
      },
    },
    {
      title: { vi: "Nối Token vào Context", en: "Append tokens to context" }, kind: "recap",
      body: { vi: "Code giữ Logits cố định để học Decoding. Runtime thật tính Logits mới dựa trên Context đã nối Token.", en: "The code holds logits fixed to teach decoding. A live model computes new logits from the expanded context." },
      lines: [11, 14, 15], watch: { focus: "Context grows" }, verdict: "ac", fit: "all",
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
  scene.add("n0", { shape: shapes.block({ label: "3 logits", w: 86, h: 40 }), x: -1.65, y: 0, shadow: true });
  scene.add("n1", { shape: shapes.block({ label: "T=0.5", w: 66, h: 40 }), x: 1.65, y: 0, shadow: true });
  scene.add("n2", { shape: shapes.block({ label: "T=2.0", w: 66, h: 40 }), x: 1.65, y: 2.5, shadow: true });
  scene.add("n3", { shape: shapes.block({ label: "Sample 4 max", w: 122, h: 40 }), x: -1.65, y: 2.5, shadow: true });
  scene.add("n4", { shape: shapes.block({ label: "Context grows", w: 131, h: 40 }), x: 0, y: 5, shadow: true });
  scene.link("e01", { from: "n0", to: "n1", anchor: "center", arrow: true, bend: 0 });
  scene.link("e12", { from: "n1", to: "n2", anchor: "center", arrow: true, bend: 0 });
  scene.link("e23", { from: "n2", to: "n3", anchor: "center", arrow: true, bend: 0 });
  scene.link("e34", { from: "n3", to: "n4", anchor: "center", arrow: true, bend: 0 });
}

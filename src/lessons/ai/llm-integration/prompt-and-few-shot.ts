import type { Lesson } from "../../../lib/types";

export const lesson: Lesson = {
  track: "ai", topic: "llm-integration", slug: "prompt-and-few-shot",
  title: { vi: "Prompt và Few-Shot Baseline", en: "Prompts and a few-shot baseline" },
  added: "2026-11-29",
  summary: { vi: "Ba Ticket có nhãn riêng. Dùng cùng bộ Test để so hai bản Prompt.", en: "Three tickets have independent labels. Reuse that test set for both prompt variants." },
  level: "medium", minutes: 8, time: "Python", memory: "Paired Prompt Eval",
  goal: { vi: "Theo dõi 2/3 → 3/3.", en: "Follow 2/3 → 3/3." },
  codeLang: "Python",
  code: [
    "test = [(\"t1\",\"card declined\",\"billing\"),(\"t2\",\"parcel late\",\"delivery\"),",
    "        (\"t3\",\"refund after return\",\"returns\")]",
    "zero = \"Choose billing, delivery, or returns.\"",
    "few = zero + \"\\nrefund after return request -&gt; returns\\ncharged twice -&gt; billing\"",
    "# Recorded response fixtures, indexed by prompt version.",
    "recorded = {zero:[\"billing\",\"delivery\",\"billing\"], few:[\"billing\",\"delivery\",\"returns\"]}",
    "for prompt in (zero,few):",
    "    pred = recorded[prompt]",
    "    errors = [key for (key,_,truth),answer in zip(test,pred) if answer != truth]",
    "    print(len(test)-len(errors), len(test), errors)",
  ],
  watch: [{ key: "focus", label: { vi: "Phản hồi", en: "Response" } }],
  practice: [
    { src: "Hugging Face", name: "LLM Course: Introduction", lv: "★☆☆", url: "https://huggingface.co/learn/llm-course/chapter1/1" },
  ],
  sceneOptions: { unit: 62 },
  steps: [
    {
      title: { vi: "Đặt test trước khi sửa Prompt", en: "Fix the test set before prompting" }, kind: "problem",
      body: { vi: "Ba Ticket có nhãn riêng. Dùng cùng bộ Test để so hai bản Prompt.", en: "Three tickets have independent labels. Reuse that test set for both prompt variants." },
      lines: [1, 2], watch: { focus: "Same 3 tickets" }, verdict: "run", fit: "all",
      scene: {
        n0: { cls: "is-active" },
        n1: { o: 0.58 },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
      },
    },
    {
      title: { vi: "Mô tả taxonomy trong Prompt", en: "Define the taxonomy in the prompt" }, kind: "concept",
      body: { vi: "Prompt đầu chỉ nêu ba nhãn. Fixture đã ghi trả đúng hai câu.", en: "The first prompt only names the three labels. Recorded outputs get two examples right." },
      lines: [3, 6], watch: { focus: "Zero-shot" }, verdict: "run", fit: "all",
      scene: {
        n1: { cls: "is-active" },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        e01: { p: 1, from: { p: 0 }, dur: 500 },
      },
    },
    {
      title: { vi: "Thêm ví dụ ngoài Test", en: "Add examples outside the test set" }, kind: "step",
      body: { vi: "Prompt thứ hai có hai ví dụ ngoài Test để mô tả ranh giới billing và returns.", en: "The second prompt adds two examples outside the test set to clarify the boundary between billing and returns." },
      lines: [4, 6], watch: { focus: "Few-shot" }, verdict: "run", fit: "all",
      scene: {
        n2: { cls: "is-active" },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        e01: { p: 1 },
        e02: { p: 1, from: { p: 0 }, dur: 500 },
      },
    },
    {
      title: { vi: "So kết quả và ID lỗi", en: "Compare accuracy and error IDs" }, kind: "answer",
      body: { vi: "T3 đổi từ billing sang returns trong fixture. Đây là minh họa quy trình, nên chưa suy ra Few-Shot luôn tốt hơn.", en: "T3 changes from billing to returns in the fixture. This demonstrates the procedure and does not establish that few-shot always wins." },
      lines: [7, 8, 9, 10], watch: { focus: "2/3 → 3/3" }, verdict: "ac", fit: "all",
      scene: {
        n3: { cls: "is-good" },
        n4: { o: 0.58 },
        e01: { p: 1 },
        e02: { p: 1 },
        e13: { p: 1, from: { p: 0 }, dur: 500 },
      },
    },
    {
      title: { vi: "Thay fixture bằng model bạn dùng", en: "Replace fixtures with live responses" }, kind: "recap",
      body: { vi: "Chạy đoạn đánh giá rồi thay recorded bằng output đã lưu từ cùng model và cấu hình Decoding. Giữ nguyên Test.", en: "Run the evaluator, then replace recorded with saved outputs from a single model and decoding setup. Keep the test set fixed." },
      lines: [6, 8, 9], watch: { focus: "Same model" }, verdict: "ac", fit: "all",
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
  scene.add("n0", { shape: shapes.block({ label: "Same 3 tickets", w: 140, h: 40 }), x: 0, y: 0, shadow: true });
  scene.add("n1", { shape: shapes.block({ label: "Zero-shot", w: 95, h: 40 }), x: -1.65, y: 2.5, shadow: true });
  scene.add("n2", { shape: shapes.block({ label: "Few-shot", w: 86, h: 40 }), x: 1.65, y: 2.5, shadow: true });
  scene.add("n3", { shape: shapes.block({ label: "2/3 → 3/3", w: 95, h: 40 }), x: -1.65, y: 5, shadow: true });
  scene.add("n4", { shape: shapes.block({ label: "Same model", w: 104, h: 40 }), x: 1.65, y: 5, shadow: true });
  scene.link("e01", { from: "n0", to: "n1", anchor: "center", arrow: true, bend: 0 });
  scene.link("e02", { from: "n0", to: "n2", anchor: "center", arrow: true, bend: 0 });
  scene.link("e13", { from: "n1", to: "n3", anchor: "center", arrow: true, bend: 0 });
  scene.link("e24", { from: "n2", to: "n4", anchor: "center", arrow: true, bend: 0 });
}

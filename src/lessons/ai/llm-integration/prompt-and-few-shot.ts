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
  legend: [
    { cls: "acc", label: { vi: "đang xét", en: "in focus" } },
    { cls: "ac", label: { vi: "đúng nhãn", en: "correct label" } },
    { cls: "wa", label: { vi: "sai nhãn", en: "wrong label" } },
  ],
  entrance: ["prompt", "model", "eval", "t1", "t2", "t3"],
  steps: [
    {
      title: { vi: "Đặt test trước khi sửa Prompt", en: "Fix the test set before prompting" }, kind: "problem",
      body: { vi: "Ba Ticket có nhãn riêng. Dùng cùng bộ Test để so hai bản Prompt.", en: "Three tickets have independent labels. Reuse that test set for both prompt variants." },
      lines: [1, 2], watch: { focus: "Same 3 tickets" }, verdict: "run", fit: "all",
      scene: {
        prompt: { text: "—", sub: "not yet set", o: 0.6 },
        model: { text: "recorded", o: 0.6 },
        eval: { text: "—", sub: "3 truths", cls: "is-active" },
        t1: { text: "t1 billing", sub: "got ?", cls: "is-active", delay: 0 },
        t2: { text: "t2 delivery", sub: "got ?", cls: "is-active", delay: 0 },
        t3: { text: "t3 returns", sub: "got ?", cls: "is-active", delay: 0 },
      },
    },
    {
      title: { vi: "Mô tả taxonomy trong Prompt", en: "Define the taxonomy in the prompt" }, kind: "concept",
      body: { vi: "Prompt đầu chỉ nêu ba nhãn. Fixture đã ghi trả đúng hai câu.", en: "The first prompt only names the three labels. Recorded outputs get two examples right." },
      lines: [3, 6], watch: { focus: "Zero-shot" }, verdict: "run", fit: "all",
      scene: {
        prompt: { text: "zero-shot", sub: "3 labels only", cls: "is-active" },
        model: { text: "recorded", cls: "is-active", delay: 280 },
        eval: { text: "2/3", sub: "errors: t3", cls: "is-warn", delay: 900 },
        t1: { text: "t1 billing", sub: "got billing", cls: "is-good", delay: 640 },
        t2: { text: "t2 delivery", sub: "got delivery", cls: "is-good", delay: 640 },
        t3: { text: "t3 returns", sub: "got billing", cls: "is-bad", delay: 640 },
        p2m: { p: 1, from: { p: 0 }, dur: 300 },
        m1: { p: 1, from: { p: 0 }, delay: 320, dur: 320 },
        m2: { p: 1, from: { p: 0 }, delay: 320, dur: 320 },
        m3: { p: 1, from: { p: 0 }, delay: 320, dur: 320 },
        m2e: { p: 1, from: { p: 0 }, delay: 640, dur: 280, cls: "v-lt" },
        pIn: { follow: "p2m", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, text: "3 labels", dur: 300 },
        pOut: { follow: "m2e", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, text: "3 preds", delay: 660, dur: 300 },
      },
    },
    {
      title: { vi: "Thêm ví dụ ngoài Test", en: "Add examples outside the test set" }, kind: "step",
      body: { vi: "Prompt thứ hai có hai ví dụ ngoài Test để mô tả ranh giới billing và returns.", en: "The second prompt adds two examples outside the test set to clarify the boundary between billing and returns." },
      lines: [4, 6], watch: { focus: "Few-shot" }, verdict: "run", fit: "all",
      scene: {
        prompt: { text: "few-shot", sub: "+2 examples", cls: "is-active" },
        model: { text: "recorded", cls: "is-active", delay: 420 },
        eval: { text: "—", sub: "zero-shot: 2/3" },
        t1: { text: "t1 billing", sub: "got ?" },
        t2: { text: "t2 delivery", sub: "got ?" },
        t3: { text: "t3 returns", sub: "got ?" },
        p2m: { p: 1, from: { p: 0 }, dur: 300 },
        m1: { p: 1 },
        m2: { p: 1 },
        m3: { p: 1 },
        m2e: { p: 1 },
        pIn: { follow: "p2m", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, text: "+2 ex", delay: 120, dur: 400 },
        pOut: { text: "3 preds" },
      },
    },
    {
      title: { vi: "So kết quả và ID lỗi", en: "Compare accuracy and error IDs" }, kind: "answer",
      body: { vi: "T3 đổi từ billing sang returns trong fixture. Đây là minh họa quy trình, nên chưa suy ra Few-Shot luôn tốt hơn.", en: "T3 changes from billing to returns in the fixture. This demonstrates the procedure and does not establish that few-shot always wins." },
      lines: [7, 8, 9, 10], watch: { focus: "2/3 → 3/3" }, verdict: "ac", fit: "all",
      scene: {
        prompt: { text: "few-shot", sub: "+2 examples" },
        model: { text: "recorded" },
        eval: { text: "3/3", sub: "was 2/3 (t3)", cls: "is-good", delay: 900, fx: { type: "hop", amp: 0.25, delay: 900 } },
        t1: { text: "t1 billing", sub: "got billing", cls: "is-good", delay: 280 },
        t2: { text: "t2 delivery", sub: "got delivery", cls: "is-good", delay: 280 },
        t3: { text: "t3 returns", sub: "billing→returns", cls: "is-good", delay: 640 },
        p2m: { p: 1 },
        m1: { p: 1 },
        m2: { p: 1 },
        m3: { p: 1 },
        m2e: { p: 1, cls: "v-eq", delay: 640 },
        pIn: { text: "+2 ex" },
        pOut: { follow: "m2e", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, text: "3 preds", delay: 640, dur: 300 },
      },
    },
    {
      title: { vi: "Thay fixture bằng model bạn dùng", en: "Replace fixtures with live responses" }, kind: "recap",
      body: { vi: "Chạy đoạn đánh giá rồi thay recorded bằng output đã lưu từ cùng model và cấu hình Decoding. Giữ nguyên Test.", en: "Run the evaluator, then replace recorded with saved outputs from a single model and decoding setup. Keep the test set fixed." },
      lines: [6, 8, 9], watch: { focus: "Same model" }, verdict: "ac", fit: "all",
      scene: {
        prompt: { text: "zero / few", sub: "2 variants" },
        model: { text: "same model", cls: "is-active" },
        eval: { text: "re-score", sub: "same 3 truths", cls: "is-active", delay: 640 },
        t1: { text: "t1 billing", sub: "got ?", cls: "is-active", delay: 280 },
        t2: { text: "t2 delivery", sub: "got ?", cls: "is-active", delay: 280 },
        t3: { text: "t3 returns", sub: "got ?", cls: "is-active", delay: 280 },
        p2m: { p: 1 },
        m1: { p: 1 },
        m2: { p: 1 },
        m3: { p: 1 },
        m2e: { p: 1 },
        pIn: { text: "+2 ex" },
        pOut: { follow: "m2e", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, text: "saved", delay: 320, dur: 320 },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("prompt", { shape: shapes.doc({ title: "PROMPT", label: "—", sub: "not yet set" }), x: -4.8, y: 0, shadow: true });
  scene.add("model", { shape: shapes.model({ label: "recorded", w: 160 }), x: 0, y: 0, shadow: true });
  scene.add("eval", { shape: shapes.entity({ icon: "eval", title: "EVALUATOR", label: "—", sub: "3 truths", w: 150 }), x: 4.8, y: 0, shadow: true });
  ["t1 billing", "t2 delivery", "t3 returns"].forEach((label, i) => scene.add(`t${i + 1}`, { shape: shapes.tile({ icon: "ticket", label, sub: "got ?" }), x: (i - 1) * 2.3, y: 6, shadow: true }));
  scene.add("pIn", { shape: shapes.packet({ text: "3 labels" }), o: 0, at: 0.5 });
  scene.add("pOut", { shape: shapes.packet({ text: "3 preds" }), o: 0, at: 0.5 });
  scene.link("p2m", { from: "prompt", to: "model", anchor: "center", arrow: true, bend: 0 });
  for (const i of [1, 2, 3]) scene.link(`m${i}`, { from: "model", to: `t${i}`, anchor: "center", arrow: true, bend: 0 });
  scene.link("m2e", { from: "model", to: "eval", anchor: "center", arrow: true, bend: 0 });
}

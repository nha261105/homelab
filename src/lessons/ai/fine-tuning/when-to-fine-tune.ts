import type { Lesson } from "../../../lib/types";

export const lesson: Lesson = {
  track: "ai", topic: "fine-tuning", slug: "when-to-fine-tune",
  title: { vi: "Chọn bài toán cần Fine-tuning", en: "Choosing a fine-tuning task" },
  added: "2026-11-29",
  summary: { vi: "Ticket cần nhãn ổn định theo taxonomy. Câu hỏi đổi trả cần quy định đúng phiên bản.", en: "Ticket routing needs stable taxonomy labels. Returns questions require the correct policy version." },
  level: "hard", minutes: 8, time: "Python", memory: "Decision Worksheet",
  goal: { vi: "Theo dõi Policy via RAG.", en: "Follow Policy via RAG." },
  codeLang: "Python",
  code: [
    "gold=[\"billing\",\"delivery\",\"returns\",\"returns\"]",
    "rule=[\"billing\",\"delivery\",\"billing\",\"billing\"]",
    "few_shot_fixture=[\"billing\",\"delivery\",\"returns\",\"billing\"]",
    "for name,predicted in [(\"rule\",rule),(\"few-shot fixture\",few_shot_fixture)]:",
    "    correct=sum(a==b for a,b in zip(gold,predicted))",
    "    print(name,correct,len(gold))",
    "requirements={",
    "    \"routing taxonomy\":\"compare a learned adapter with the baseline\",",
    "    \"latest policy\":\"retrieve the current version\",",
    "}",
    "print(requirements[\"latest policy\"])",
  ],
  watch: [{ key: "focus", label: { vi: "Đối chiếu", en: "Comparison" } }],
  practice: [
    { src: "Hugging Face", name: "PEFT", lv: "★☆☆", url: "https://huggingface.co/docs/peft/en/index" },
  ],
  sceneOptions: { unit: 62 },
  steps: [
    {
      title: { vi: "Phân loại khác hỏi chính sách", en: "Distinguish two product tasks" }, kind: "problem",
      body: { vi: "Ticket cần nhãn ổn định theo taxonomy. Câu hỏi đổi trả cần quy định đúng phiên bản.", en: "Ticket routing needs stable taxonomy labels. Returns questions require the correct policy version." },
      lines: [1], watch: { focus: "Two tasks" }, verdict: "run", fit: "all",
      scene: {
        n0: { cls: "is-active" },
        n1: { o: 0.58 },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
      },
    },
    {
      title: { vi: "Chạy Baseline đơn giản", en: "Measure a simple baseline" }, kind: "concept",
      body: { vi: "Quy tắc từ khóa đúng hai trong bốn ticket. Ghi nhãn và ID các ca sai để điều tra.", en: "A keyword-rule fixture gets two of four tickets right. Record failed cases and their labels for inspection." },
      lines: [3], watch: { focus: "Rules 2/4" }, verdict: "run", fit: "all",
      scene: {
        n1: { cls: "is-active" },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        e01: { p: 1, from: { p: 0 }, dur: 500 },
      },
    },
    {
      title: { vi: "Đo sau khi thêm ví dụ", en: "Measure after adding examples" }, kind: "step",
      body: { vi: "Fixture Few-Shot đúng ba trong bốn. Ca returns còn sai giúp đặt câu hỏi liệu cần thêm dữ liệu hay cần Adapter.", en: "The few-shot fixture gets three of four. The remaining returns error prompts a decision about more examples versus an adapter." },
      lines: [6], watch: { focus: "Few-shot 3/4" }, verdict: "run", fit: "all",
      scene: {
        n2: { cls: "is-active" },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        e01: { p: 1 },
        e02: { p: 1, from: { p: 0 }, dur: 500 },
      },
    },
    {
      title: { vi: "Đưa kiến thức đổi vào kho", en: "Retrieve changing policy data" }, kind: "answer",
      body: { vi: "Đưa phiên bản chính sách vào kho có nguồn. Fine-tuning có thể phù hợp hơn khi hành vi gán nhãn còn sai lặp lại trên dữ liệu đại diện.", en: "Put policy versions in a sourced corpus. Fine-tuning becomes plausible when label behavior repeatedly fails on representative data." },
      lines: [9], watch: { focus: "Policy via RAG" }, verdict: "ac", fit: "all",
      scene: {
        n3: { cls: "is-good" },
        n4: { o: 0.58 },
        e01: { p: 1 },
        e02: { p: 1 },
        e13: { p: 1, from: { p: 0 }, dur: 500 },
      },
    },
    {
      title: { vi: "Viết tiêu chí cho thử nghiệm", en: "Specify what the experiment must prove" }, kind: "recap",
      body: { vi: "Đổi fixture thành kết quả thật từ rule và Prompt. Chỉ chọn Adapter nếu bộ Test giữ riêng cải thiện đủ để bù chi phí vận hành.", en: "Replace fixtures with actual rule and prompt outputs. Adopt an adapter only if held-out improvements justify operational cost." },
      lines: [11], watch: { focus: "Measure first" }, verdict: "ac", fit: "all",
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
  scene.add("n0", { shape: shapes.block({ label: "Two tasks", w: 95, h: 40 }), x: 0, y: 0, shadow: true });
  scene.add("n1", { shape: shapes.block({ label: "Rules 2/4", w: 95, h: 40 }), x: -1.65, y: 2.5, shadow: true });
  scene.add("n2", { shape: shapes.block({ label: "Few-shot 3/4", w: 122, h: 40 }), x: 1.65, y: 2.5, shadow: true });
  scene.add("n3", { shape: shapes.block({ label: "Policy via RAG", w: 140, h: 40 }), x: -1.65, y: 5, shadow: true });
  scene.add("n4", { shape: shapes.block({ label: "Measure first", w: 131, h: 40 }), x: 1.65, y: 5, shadow: true });
  scene.link("e01", { from: "n0", to: "n1", anchor: "center", arrow: true, bend: 0 });
  scene.link("e02", { from: "n0", to: "n2", anchor: "center", arrow: true, bend: 0 });
  scene.link("e13", { from: "n1", to: "n3", anchor: "center", arrow: true, bend: 0 });
  scene.link("e24", { from: "n2", to: "n4", anchor: "center", arrow: true, bend: 0 });
}

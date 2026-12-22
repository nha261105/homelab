import type { Lesson } from "../../../lib/types";

// gold labels of the four tickets; `preds` is what the current predictor answered ("?" = not run yet)
const gold = ["billing", "delivery", "returns", "returns"];
const tickets = (preds: string[], cls = "") => Object.fromEntries(gold.map((g, i) => [`t${i}`, {
  sub: `→ ${preds[i]}`, cls: preds[i] === "?" ? cls : preds[i] === g ? "is-good" : "is-bad", delay: 640,
}]));
// only one predictor is on stage at a time; its four lines fan out to the tickets
const predictor = (id: string) => Object.fromEntries(["route", "rule", "shot", "adapter"].map((k) => [k, k === id ? { o: 1, cls: "is-active" } : { o: 0 }]));
const fan = (draw = false) => Object.fromEntries([0, 1, 2, 3].map((i) => [`e${i}`, draw ? { p: 1, from: { p: 0 }, delay: 280 } : { p: 1 }]));
const none = ["?", "?", "?", "?"];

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
  legend: [
    { cls: "acc", label: { vi: "đang dự đoán", en: "predicting" } },
    { cls: "ac", label: { vi: "đúng nhãn / nguồn đúng", en: "correct label / sourced" } },
    { cls: "wa", label: { vi: "sai nhãn", en: "wrong label" } },
    { cls: "tle", label: { vi: "chưa đủ", en: "not enough yet" } },
  ],
  entrance: ["route", "t0", "t1", "t2", "t3", "ask", "policy"],
  steps: [
    {
      title: { vi: "Phân loại khác hỏi chính sách", en: "Distinguish two product tasks" }, kind: "problem",
      body: { vi: "Ticket cần nhãn ổn định theo taxonomy. Câu hỏi đổi trả cần quy định đúng phiên bản.", en: "Ticket routing needs stable taxonomy labels. Returns questions require the correct policy version." },
      lines: [1], watch: { focus: "Two tasks" }, verdict: "run", fit: "all",
      scene: { ...predictor("route"), ...fan(true), ...tickets(none, "is-active"), ask: { cls: "is-active" }, policy: { o: 0.55 }, score: { text: "2/4" } },
    },
    {
      title: { vi: "Chạy Baseline đơn giản", en: "Measure a simple baseline" }, kind: "concept",
      body: { vi: "Quy tắc từ khóa đúng hai trong bốn ticket. Ghi nhãn và ID các ca sai để điều tra.", en: "A keyword-rule fixture gets two of four tickets right. Record failed cases and their labels for inspection." },
      lines: [3], watch: { focus: "Rules 2/4" }, verdict: "run", fit: "all",
      scene: {
        ...predictor("rule"), ...fan(true), ...tickets(["billing", "delivery", "billing", "billing"]),
        score: { o: 1, text: "2/4", cls: "is-warn", from: { o: 0 }, delay: 900 }, ask: { o: 0.55 }, policy: { o: 0.55 },
      },
    },
    {
      title: { vi: "Đo sau khi thêm ví dụ", en: "Measure after adding examples" }, kind: "step",
      body: { vi: "Fixture Few-Shot đúng ba trong bốn. Ca returns còn sai giúp đặt câu hỏi liệu cần thêm dữ liệu hay cần Adapter.", en: "The few-shot fixture gets three of four. The remaining returns error prompts a decision about more examples versus an adapter." },
      lines: [6], watch: { focus: "Few-shot 3/4" }, verdict: "run", fit: "all",
      scene: {
        ...predictor("shot"), ...fan(true), ...tickets(["billing", "delivery", "returns", "billing"]),
        score: { o: 1, text: "3/4", cls: "is-warn", from: { o: 0 }, delay: 900 }, ask: { o: 0.55 }, policy: { o: 0.55 },
      },
    },
    {
      title: { vi: "Đưa kiến thức đổi vào kho", en: "Retrieve changing policy data" }, kind: "answer",
      body: { vi: "Đưa phiên bản chính sách vào kho có nguồn. Fine-tuning có thể phù hợp hơn khi hành vi gán nhãn còn sai lặp lại trên dữ liệu đại diện.", en: "Put policy versions in a sourced corpus. Fine-tuning becomes plausible when label behavior repeatedly fails on representative data." },
      lines: [9], watch: { focus: "Policy via RAG" }, verdict: "ac", fit: "all",
      scene: {
        ...predictor("shot"), ...fan(), ...tickets(["billing", "delivery", "returns", "billing"]),
        score: { o: 1, text: "3/4", cls: "is-warn" }, ask: { cls: "is-good", delay: 900 }, policy: { cls: "is-active" },
        q: { p: 1, from: { p: 0 }, delay: 280 }, doc: { o: 1, at: 0.55, from: { at: 0.12, o: 0 }, delay: 500 },
      },
    },
    {
      title: { vi: "Viết tiêu chí cho thử nghiệm", en: "Specify what the experiment must prove" }, kind: "recap",
      body: { vi: "Đổi fixture thành kết quả thật từ rule và Prompt. Chỉ chọn Adapter nếu bộ Test giữ riêng cải thiện đủ để bù chi phí vận hành.", en: "Replace fixtures with actual rule and prompt outputs. Adopt an adapter only if held-out improvements justify operational cost." },
      lines: [11], watch: { focus: "Measure first" }, verdict: "ac", fit: "all",
      scene: {
        ...predictor("adapter"), adapter: { o: 1, cls: "is-warn" }, ...fan(true), ...tickets(none),
        score: { o: 1, text: "held-out ?", cls: "is-warn", delay: 900 }, ask: { cls: "is-good" }, policy: {},
        q: { p: 1 },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  const top = (id: string, icon: string, title: string, label: string) =>
    scene.add(id, { shape: shapes.entity({ icon, title, label, w: 170 }), x: 0, y: 0, shadow: true });
  top("route", "flow", "ROUTING", "3 labels");
  top("rule", "filter", "RULE", "keywords");
  top("shot", "prompt", "FEW-SHOT", "examples");
  top("adapter", "layers", "ADAPTER", "candidate");
  gold.forEach((label, i) => scene.add(`t${i}`, { shape: shapes.tile({ icon: "token", label, sub: "→ ?" }), x: -2.4 + i * 1.6, y: 7, shadow: true }));
  scene.add("score", { shape: shapes.pill({ text: "2/4" }), x: 2.8, y: -0.6, o: 0 });
  scene.add("ask", { shape: shapes.entity({ icon: "user", title: "QUESTION", label: "returns?", w: 160 }), x: 6, y: 0, shadow: true });
  scene.add("policy", { shape: shapes.db({ title: "POLICY", label: "v1 · v2", sub: "sourced" }), x: 6, y: 7, shadow: true });
  scene.add("doc", { shape: shapes.packet({ text: "v2", icon: "doc" }), o: 0, at: 0.55, follow: "q" });
  for (let i = 0; i < 4; i++) scene.link(`e${i}`, { from: "route", to: `t${i}`, anchor: "center", arrow: true, bend: 0 });
  scene.link("q", { from: "policy", to: "ask", anchor: "center", arrow: true, bend: 0 });
}

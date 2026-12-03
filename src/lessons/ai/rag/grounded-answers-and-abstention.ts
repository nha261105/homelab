import type { Lesson } from "../../../lib/types";

export const lesson: Lesson = {
  track: "ai", topic: "rag", slug: "grounded-answers-and-abstention",
  title: { vi: "Citation, Grounding và Abstention", en: "Citations, grounding, and abstention" },
  added: "2026-11-29",
  summary: { vi: "R1 chỉ đề cập hạn đổi trả 30 ngày. Fixture có một câu hỏi về hạn và một câu về pickup.", en: "R1 states only a 30-day return window. One fixture question asks about the window and another about pickup." },
  level: "medium", minutes: 8, time: "Python", memory: "Evidence Check",
  goal: { vi: "Theo dõi Abstain.", en: "Follow Abstain." },
  codeLang: "Python",
  code: [
    "evidence={\"R1\":\"Returns within 30 days.\"}",
    "cases=[",
    "    (\"return window\",\"30 days\",\"R1\"),",
    "    (\"pickup available\",\"yes\",\"R1\"),",
    "]",
    "def respond(question,answer,source):",
    "    found=evidence.get(source,\"\")",
    "    # A literal rule for the two-case fixture.",
    "    if question==\"return window\" and answer in found:",
    "        return f\"{answer} [{source}]\"",
    "    return \"insufficient evidence\"",
    "for case in cases:",
    "    print(respond(*case))",
  ],
  watch: [{ key: "focus", label: { vi: "Luồng RAG", en: "RAG path" } }],
  practice: [
    { src: "Microsoft Learn", name: "RAG and Generative AI", lv: "★☆☆", url: "https://learn.microsoft.com/en-us/azure/search/retrieval-augmented-generation-overview" },
  ],
  sceneOptions: { unit: 62 },
  steps: [
    {
      title: { vi: "Đọc nguồn trước câu trả lời", en: "Read the source first" }, kind: "problem",
      body: { vi: "R1 chỉ đề cập hạn đổi trả 30 ngày. Fixture có một câu hỏi về hạn và một câu về pickup.", en: "R1 states only a 30-day return window. One fixture question asks about the window and another about pickup." },
      lines: [1, 2, 3, 4], watch: { focus: "R1 policy" }, verdict: "run", fit: "all",
      scene: {
        n0: { cls: "is-active" },
        n1: { o: 0.58 },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
      },
    },
    {
      title: { vi: "Nối luận điểm với nguồn", en: "Connect the claim to evidence" }, kind: "concept",
      body: { vi: "Đáp án \"30 days\" xuất hiện trong R1 và phù hợp câu hỏi về thời hạn.", en: "\"30 days\" is stated in R1 and answers the question about the window." },
      lines: [1, 3, 7, 9], watch: { focus: "Return window" }, verdict: "run", fit: "all",
      scene: {
        n1: { cls: "is-active" },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        e01: { p: 1, from: { p: 0 }, dur: 500 },
      },
    },
    {
      title: { vi: "Nhận ra thiếu bằng chứng", en: "Recognize missing evidence" }, kind: "step",
      body: { vi: "Nguồn không nói về pickup. Một Citation chỉ tới tài liệu hợp lệ vẫn có thể không hỗ trợ luận điểm.", en: "The source says nothing about pickup. A citation can point to a real source that does not support its claim." },
      lines: [1, 4, 7], watch: { focus: "Pickup?" }, verdict: "run", fit: "all",
      scene: {
        n2: { cls: "is-active" },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        e01: { p: 1 },
        e12: { p: 1, from: { p: 0 }, dur: 500 },
      },
    },
    {
      title: { vi: "Chọn trả lời có giới hạn", en: "Abstain when evidence is missing" }, kind: "answer",
      body: { vi: "Lượt đầu in 30 days và R1. Lượt sau trả insufficient evidence thay vì suy đoán.", en: "The first case prints 30 days and R1. The second returns insufficient evidence rather than guessing." },
      lines: [9, 10, 11], watch: { focus: "Abstain" }, verdict: "ac", fit: "all",
      scene: {
        n3: { cls: "is-good" },
        n4: { o: 0.58 },
        e01: { p: 1 },
        e12: { p: 1 },
        e13: { p: 1, from: { p: 0 }, dur: 500 },
      },
    },
    {
      title: { vi: "Kiểm tra câu tự nhiên thật", en: "Evaluate natural-language claims" }, kind: "recap",
      body: { vi: "Luật literal chỉ phục vụ fixture. Với RAG thật, đọc cặp claim–evidence và đánh giá riêng độ đúng của Citation.", en: "The literal rule is just for the fixture. For live RAG, inspect claim–evidence pairs and evaluate citation correctness separately." },
      lines: [7, 8, 9], watch: { focus: "Review claims" }, verdict: "ac", fit: "all",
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
  scene.add("n0", { shape: shapes.block({ label: "R1 policy", w: 95, h: 40 }), x: 0, y: 0, shadow: true });
  scene.add("n1", { shape: shapes.block({ label: "Return window", w: 131, h: 40 }), x: 0, y: 2.35, shadow: true });
  scene.add("n2", { shape: shapes.block({ label: "Pickup?", w: 77, h: 40 }), x: -1.65, y: 4.9, shadow: true });
  scene.add("n3", { shape: shapes.block({ label: "Abstain", w: 77, h: 40 }), x: 1.65, y: 4.9, shadow: true });
  scene.add("n4", { shape: shapes.block({ label: "Review claims", w: 131, h: 40 }), x: 0, y: 7.35, shadow: true });
  scene.link("e01", { from: "n0", to: "n1", anchor: "center", arrow: true, bend: 0 });
  scene.link("e12", { from: "n1", to: "n2", anchor: "center", arrow: true, bend: 0 });
  scene.link("e13", { from: "n1", to: "n3", anchor: "center", arrow: true, bend: 0 });
  scene.link("e34", { from: "n3", to: "n4", anchor: "center", arrow: true, bend: 0 });
}

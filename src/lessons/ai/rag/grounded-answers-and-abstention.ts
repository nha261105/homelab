import type { Lesson } from "../../../lib/types";

const draw = (cls = "", delay = 0) => ({ p: 1, cls, from: { p: 0 }, delay, dur: 380 });
const send = (follow: string, text: string, cls = "is-active", delay = 280) => ({ follow, text, cls, o: 1, at: 0.55, from: { at: 0.14, o: 0 }, delay, dur: 420 });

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
  legend: [
    { cls: "acc", label: { vi: "đang xét", en: "in focus" } },
    { cls: "ac", label: { vi: "có bằng chứng", en: "supported" } },
    { cls: "wa", label: { vi: "thiếu bằng chứng", en: "unsupported" } },
    { cls: "dim", label: { vi: "luật chỉ cho fixture", en: "fixture-only rule" } },
  ],
  entrance: ["client", "check", "r1"],
  steps: [
    {
      title: { vi: "Đọc nguồn trước câu trả lời", en: "Read the source first" }, kind: "problem",
      body: { vi: "R1 chỉ đề cập hạn đổi trả 30 ngày. Fixture có một câu hỏi về hạn và một câu về pickup.", en: "R1 states only a 30-day return window. One fixture question asks about the window and another about pickup." },
      lines: [1, 2, 3, 4], watch: { focus: "R1 policy" }, verdict: "run", fit: "all",
      scene: {
        client: { text: "2 questions" }, check: { text: "respond()" }, r1: { cls: "is-active", fx: { type: "hop", delay: 300 } },
      },
    },
    {
      title: { vi: "Nối luận điểm với nguồn", en: "Connect the claim to evidence" }, kind: "concept",
      body: { vi: "Đáp án \"30 days\" xuất hiện trong R1 và phù hợp câu hỏi về thời hạn.", en: "\"30 days\" is stated in R1 and answers the question about the window." },
      lines: [1, 3, 7, 9], watch: { focus: "Return window" }, verdict: "run", fit: "all",
      scene: {
        client: { text: "return window?", cls: "is-active" }, check: { text: "30 days ∈ R1", cls: "is-good", delay: 700, fx: "hop" },
        r1: { cls: "is-active" },
        ask: draw("", 0), look: draw("v-eq", 360), q: send("ask", "window?", "is-active", 0), ev: send("look", "30 days", "is-good", 360),
      },
    },
    {
      title: { vi: "Nhận ra thiếu bằng chứng", en: "Recognize missing evidence" }, kind: "step",
      body: { vi: "Nguồn không nói về pickup. Một Citation chỉ tới tài liệu hợp lệ vẫn có thể không hỗ trợ luận điểm.", en: "The source says nothing about pickup. A citation can point to a real source that does not support its claim." },
      lines: [1, 4, 7], watch: { focus: "Pickup?" }, verdict: "run", fit: "all",
      scene: {
        client: { text: "pickup?", cls: "is-active" }, check: { text: "pickup ∉ R1", cls: "is-warn", delay: 700, fx: "shake" },
        r1: { cls: "is-warn", delay: 360 },
        ask: draw("", 0), look: draw("v-lt", 360), q: send("ask", "pickup?", "is-active", 0), ev: send("look", "R1", "is-warn", 360),
      },
    },
    {
      title: { vi: "Chọn trả lời có giới hạn", en: "Abstain when evidence is missing" }, kind: "answer",
      body: { vi: "Lượt đầu in 30 days và R1. Lượt sau trả insufficient evidence thay vì suy đoán.", en: "The first case prints 30 days and R1. The second returns insufficient evidence rather than guessing." },
      lines: [9, 10, 11], watch: { focus: "Abstain" }, verdict: "ac", fit: "all",
      scene: {
        client: { text: "2 answers" }, check: { text: "respond()", cls: "is-active" }, r1: {},
        look: { p: 1 }, reply: draw("v-eq"), ev: send("reply", "abstain", "is-warn"),
        a1: { o: 1, cls: "is-good", from: { o: 0, s: 0.7 }, delay: 500, ease: "back" },
        a2: { o: 1, cls: "is-warn", from: { o: 0, s: 0.7 }, delay: 800, ease: "back" },
      },
    },
    {
      title: { vi: "Kiểm tra câu tự nhiên thật", en: "Evaluate natural-language claims" }, kind: "recap",
      body: { vi: "Luật literal chỉ phục vụ fixture. Với RAG thật, đọc cặp claim–evidence và đánh giá riêng độ đúng của Citation.", en: "The literal rule is just for the fixture. For live RAG, inspect claim–evidence pairs and evaluate citation correctness separately." },
      lines: [7, 8, 9], watch: { focus: "Review claims" }, verdict: "ac", fit: "all",
      scene: {
        client: { text: "2 answers" }, check: { text: "literal rule", cls: "is-out" }, r1: { cls: "is-active" },
        a1: { o: 1, cls: "is-good" }, a2: { o: 1, cls: "is-warn" },
        review: { o: 1, cls: "is-active", from: { o: 0, s: 0.7 }, ease: "back" },
        audit: draw("", 280), q: send("audit", "claim?", "is-active", 500),
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("client", { shape: shapes.browser({ label: "2 questions", w: 170 }), x: -2.7, y: 0, shadow: true });
  scene.add("check", { shape: shapes.entity({ icon: "filter", title: "CHECK", label: "respond()", w: 180 }), x: 2.7, y: 0, shadow: true });
  scene.add("r1", { shape: shapes.doc({ title: "EVIDENCE R1", label: "Returns within 30 days.", w: 220 }), x: 2.7, y: 7, shadow: true });
  scene.add("a1", { shape: shapes.pill({ text: "30 days [R1]" }), x: -2.7, y: 2.6, o: 0 });
  scene.add("a2", { shape: shapes.pill({ text: "insufficient evidence" }), x: -2.7, y: 4, o: 0 });
  scene.add("review", { shape: shapes.tile({ icon: "eye", label: "review" }), x: -2.7, y: 7, o: 0, shadow: true });
  for (const id of ["q", "ev"]) scene.add(id, { shape: shapes.packet({ text: "R1" }), o: 0, at: 0.5 });
  scene.link("ask", { from: "client", to: "check", anchor: "center", arrow: true, bend: 0.14 });
  scene.link("reply", { from: "check", to: "client", anchor: "center", arrow: true, bend: 0.14 });
  scene.link("look", { from: "r1", to: "check", anchor: "center", arrow: true, bend: 0 });
  scene.link("audit", { from: "review", to: "r1", anchor: "center", arrow: true, bend: 0 });
}

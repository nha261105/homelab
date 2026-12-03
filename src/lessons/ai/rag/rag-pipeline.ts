import type { Lesson } from "../../../lib/types";

export const lesson: Lesson = {
  track: "ai", topic: "rag", slug: "rag-pipeline",
  title: { vi: "Pipeline RAG từ câu hỏi đến nguồn", en: "A RAG pipeline from question to source" },
  added: "2026-11-29",
  summary: { vi: "Khách hỏi về chính sách returns. Corpus giả có chính sách đổi trả, giao hàng và hóa đơn.", en: "A customer asks about returns. The fixture corpus contains returns, shipping, and billing policies." },
  level: "medium", minutes: 8, time: "Python", memory: "Retrieval + Context",
  goal: { vi: "Theo dõi 30 days.", en: "Follow 30 days." },
  codeLang: "Python",
  code: [
    "docs={\"returns-01\":\"returns allowed within 30 days\",",
    "      \"shipping-01\":\"shipping takes 3 days\", \"billing-01\":\"billing invoices by email\"}",
    "question=\"returns allowed?\"",
    "def tokens(text):",
    "    return set(text.lower().replace(\"?\",\"\").split())",
    "source=max(docs,key=lambda key: len(tokens(question) &amp; tokens(docs[key])))",
    "context=f\"[{source}] {docs[source]}\"",
    "def answer_from_fixture(evidence):",
    "    return evidence.split(\"] \",1)[1].capitalize() + \".\"",
    "print(\"retrieved:\",source)",
    "print(\"context:\",context)",
    "print(answer_from_fixture(context), f\"[{source}]\")",
  ],
  watch: [{ key: "focus", label: { vi: "Luồng RAG", en: "RAG path" } }],
  practice: [
    { src: "Microsoft Learn", name: "RAG and Generative AI", lv: "★☆☆", url: "https://learn.microsoft.com/en-us/azure/search/retrieval-augmented-generation-overview" },
  ],
  sceneOptions: { unit: 62 },
  steps: [
    {
      title: { vi: "Nhận câu hỏi có chủ đích", en: "Start with a specific question" }, kind: "problem",
      body: { vi: "Khách hỏi về chính sách returns. Corpus giả có chính sách đổi trả, giao hàng và hóa đơn.", en: "A customer asks about returns. The fixture corpus contains returns, shipping, and billing policies." },
      lines: [1, 2, 3], watch: { focus: "Question" }, verdict: "run", fit: "all",
      scene: {
        n0: { cls: "is-active" },
        n1: { o: 0.58 },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
      },
    },
    {
      title: { vi: "Tìm đoạn ứng viên", en: "Retrieve a candidate passage" }, kind: "concept",
      body: { vi: "Retriever đếm token trùng và chọn returns-01. ID giữ kết nối giữa kết quả và văn bản gốc.", en: "The retriever counts overlapping tokens and selects returns-01. Its identifier links the result to source text." },
      lines: [4, 5, 6, 10], watch: { focus: "Retrieve ID" }, verdict: "run", fit: "all",
      scene: {
        n1: { cls: "is-active" },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        e01: { p: 1, from: { p: 0 }, dur: 500 },
      },
    },
    {
      title: { vi: "Đưa đoạn vào Context", en: "Assemble the context" }, kind: "step",
      body: { vi: "Context chứa cả văn bản lẫn ID. Với nhiều đoạn, sắp xếp và giới hạn theo ngân sách Token.", en: "The context contains both text and ID. With several passages, order them and enforce a token budget." },
      lines: [7, 11], watch: { focus: "Assemble" }, verdict: "run", fit: "all",
      scene: {
        n2: { cls: "is-active" },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        e01: { p: 1 },
        e12: { p: 1, from: { p: 0 }, dur: 500 },
      },
    },
    {
      title: { vi: "Tạo câu trả lời kèm nguồn", en: "Return an answer with a source" }, kind: "answer",
      body: { vi: "Hàm fixture trả câu từ đoạn và ghi returns-01. Hàm này thay Generator để đối chiếu luồng mà không gọi API.", en: "The fixture returns text from the passage and cites returns-01. It stands in for a generator so the data flow can be checked without an API." },
      lines: [8, 9, 12], watch: { focus: "30 days" }, verdict: "ac", fit: "all",
      scene: {
        n3: { cls: "is-good" },
        n4: { o: 0.58 },
        e01: { p: 1 },
        e12: { p: 1 },
        e23: { p: 1, from: { p: 0 }, dur: 500 },
      },
    },
    {
      title: { vi: "Theo dõi cùng ID qua từng bước", en: "Trace the ID through each stage" }, kind: "recap",
      body: { vi: "Chạy script rồi đổi câu hỏi sang billing. Xác minh ID trong Context và Citation cùng trỏ một tài liệu.", en: "Run the script, then ask about billing. Verify that the context ID and citation point to the same document." },
      lines: [6, 10, 11, 12], watch: { focus: "Inspect stage" }, verdict: "ac", fit: "all",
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
  scene.add("n0", { shape: shapes.block({ label: "Question", w: 86, h: 40 }), x: -1.65, y: 0, shadow: true });
  scene.add("n1", { shape: shapes.block({ label: "Retrieve ID", w: 113, h: 40 }), x: 1.65, y: 0, shadow: true });
  scene.add("n2", { shape: shapes.block({ label: "Assemble", w: 86, h: 40 }), x: 1.65, y: 2.5, shadow: true });
  scene.add("n3", { shape: shapes.block({ label: "30 days", w: 77, h: 40 }), x: -1.65, y: 2.5, shadow: true });
  scene.add("n4", { shape: shapes.block({ label: "Inspect stage", w: 131, h: 40 }), x: 0, y: 5, shadow: true });
  scene.link("e01", { from: "n0", to: "n1", anchor: "center", arrow: true, bend: 0 });
  scene.link("e12", { from: "n1", to: "n2", anchor: "center", arrow: true, bend: 0 });
  scene.link("e23", { from: "n2", to: "n3", anchor: "center", arrow: true, bend: 0 });
  scene.link("e34", { from: "n3", to: "n4", anchor: "center", arrow: true, bend: 0 });
}

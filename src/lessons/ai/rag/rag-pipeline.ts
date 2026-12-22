import type { Lesson } from "../../../lib/types";

const draw = (cls = "", delay = 0) => ({ p: 1, cls, from: { p: 0 }, delay, dur: 380 });
const send = (follow: string, text: string, cls = "is-active", delay = 280) => ({ follow, text, cls, o: 1, at: 0.55, from: { at: 0.14, o: 0 }, delay, dur: 420 });
const corpus = (ret: string, bill: string, hit: "d1" | "d3" | null) => ({
  d1: { sub: ret, cls: hit === "d1" ? "is-good" : "", o: hit === "d3" ? 0.55 : 1 },
  d2: { sub: hit ? "hits 0" : "", o: hit ? 0.55 : 1 },
  d3: { sub: bill, cls: hit === "d3" ? "is-good" : "", o: hit === "d1" ? 0.55 : 1 },
});
const outbound = (follow: string, text: string) => ({ follow, text, cls: "is-active", o: 0, at: 0.95, from: { at: 0.14, o: 1 }, dur: 300 });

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
  legend: [
    { cls: "acc", label: { vi: "bước đang chạy", en: "running stage" } },
    { cls: "ac", label: { vi: "đoạn được chọn / cùng ID", en: "selected passage / same ID" } },
    { cls: "dim", label: { vi: "chưa dùng", en: "unused" } },
  ],
  entrance: ["client", "ret", "d1", "d2", "d3", "ctx", "gen"],
  steps: [
    {
      title: { vi: "Nhận câu hỏi có chủ đích", en: "Start with a specific question" }, kind: "problem",
      body: { vi: "Khách hỏi về chính sách returns. Corpus giả có chính sách đổi trả, giao hàng và hóa đơn.", en: "A customer asks about returns. The fixture corpus contains returns, shipping, and billing policies." },
      lines: [1, 2, 3], watch: { focus: "Question" }, verdict: "run", fit: "all",
      scene: {
        client: { text: "returns allowed?", cls: "is-active" }, ret: {}, ctx: { text: "empty", o: 0.5 }, gen: { o: 0.5 },
        ...corpus("", "", null),
      },
    },
    {
      title: { vi: "Tìm đoạn ứng viên", en: "Retrieve a candidate passage" }, kind: "concept",
      body: { vi: "Retriever đếm token trùng và chọn returns-01. ID giữ kết nối giữa kết quả và văn bản gốc.", en: "The retriever counts overlapping tokens and selects returns-01. Its identifier links the result to source text." },
      lines: [4, 5, 6, 10], watch: { focus: "Retrieve ID" }, verdict: "run", fit: "all",
      scene: {
        client: { text: "returns allowed?" }, ret: { cls: "is-active" }, ctx: { text: "empty", o: 0.5 }, gen: { o: 0.5 },
        ...corpus("hits 2", "hits 0", "d1"),
        c2r: draw(), q: outbound("c2r", "query"), t1: draw("v-eq", 380), id: send("t1", "returns-01", "is-good", 420),
      },
    },
    {
      title: { vi: "Đưa đoạn vào Context", en: "Assemble the context" }, kind: "step",
      body: { vi: "Context chứa cả văn bản lẫn ID. Với nhiều đoạn, sắp xếp và giới hạn theo ngân sách Token.", en: "The context contains both text and ID. With several passages, order them and enforce a token budget." },
      lines: [7, 11], watch: { focus: "Assemble" }, verdict: "run", fit: "all",
      scene: {
        client: { text: "returns allowed?" }, ret: { cls: "is-active" },
        ctx: { text: "[returns-01] 30 days", cls: "is-active", delay: 640, fx: "squash" }, gen: { o: 0.5 },
        ...corpus("hits 2", "hits 0", "d1"),
        c2r: { p: 1 }, t1: { p: 1, cls: "v-eq" }, r2x: draw(), id: send("r2x", "ID + text"),
      },
    },
    {
      title: { vi: "Tạo câu trả lời kèm nguồn", en: "Return an answer with a source" }, kind: "answer",
      body: { vi: "Hàm fixture trả câu từ đoạn và ghi returns-01. Hàm này thay Generator để đối chiếu luồng mà không gọi API.", en: "The fixture returns text from the passage and cites returns-01. It stands in for a generator so the data flow can be checked without an API." },
      lines: [8, 9, 12], watch: { focus: "30 days" }, verdict: "ac", fit: "all",
      scene: {
        client: { text: "30 days [returns-01]", cls: "is-good", delay: 900 }, ret: {},
        ctx: { text: "[returns-01] 30 days" }, gen: { cls: "is-active", delay: 280 },
        ...corpus("hits 2", "hits 0", "d1"),
        t1: { p: 1, cls: "v-eq" }, r2x: { p: 1 }, x2g: draw(), g2c: draw("v-eq", 480), id: send("g2c", "30 days", "is-good", 560),
      },
    },
    {
      title: { vi: "Theo dõi cùng ID qua từng bước", en: "Trace the ID through each stage" }, kind: "recap",
      body: { vi: "Chạy script rồi đổi câu hỏi sang billing. Xác minh ID trong Context và Citation cùng trỏ một tài liệu.", en: "Run the script, then ask about billing. Verify that the context ID and citation point to the same document." },
      lines: [6, 10, 11, 12], watch: { focus: "Inspect stage" }, verdict: "ac", fit: "all",
      scene: {
        client: { text: "[billing-01] email", cls: "is-good", delay: 900 }, ret: {},
        ctx: { text: "[billing-01] email", cls: "is-good", delay: 500 }, gen: {},
        ...corpus("hits 0", "hits 1", "d3"),
        t3: draw("v-eq"), r2x: draw("v-eq", 280), x2g: draw("v-eq", 460), g2c: draw("v-eq", 640), id: send("t3", "billing-01", "is-good", 100),
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("client", { shape: shapes.browser({ label: "returns allowed?", w: 190 }), x: -5, y: 0, shadow: true });
  scene.add("ret", { shape: shapes.entity({ icon: "search", title: "RETRIEVER", label: "overlap" }), x: 0, y: 0, shadow: true });
  for (const [id, label, y] of [["d1", "returns-01", -2.2], ["d2", "shipping-01", 2.4], ["d3", "billing-01", 7]] as const)
    scene.add(id, { shape: shapes.tile({ icon: "doc", label, sub: "" }), x: 5, y, shadow: true });
  scene.add("ctx", { shape: shapes.doc({ title: "CONTEXT", label: "empty", w: 200 }), x: 0, y: 7, shadow: true });
  scene.add("gen", { shape: shapes.model({ title: "GENERATOR", label: "fixture" }), x: -5, y: 7, shadow: true });
  for (const id of ["q", "id"]) scene.add(id, { shape: shapes.packet({ text: "ID" }), o: 0, at: 0.5 });
  scene.link("c2r", { from: "client", to: "ret", anchor: "center", arrow: true, bend: 0 });
  scene.link("t1", { from: "d1", to: "ret", anchor: "center", arrow: true, bend: 0 });
  scene.link("t3", { from: "d3", to: "ret", anchor: "center", arrow: true, bend: 0 });
  scene.link("r2x", { from: "ret", to: "ctx", anchor: "center", arrow: true, bend: 0 });
  scene.link("x2g", { from: "ctx", to: "gen", anchor: "center", arrow: true, bend: 0 });
  scene.link("g2c", { from: "gen", to: "client", anchor: "center", arrow: true, bend: 0 });
}

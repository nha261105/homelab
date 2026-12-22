import type { Lesson } from "../../../lib/types";

// a packet travels along a link and stays in the middle of it
const send = (follow: string, text: string, cls = "is-active", delay = 280) => ({ follow, text, at: 0.55, from: { at: 0.15, o: 0 }, o: 1, cls, delay, dur: 420 });
// an outbound packet that is gone before the next one appears
const pass = (follow: string, text: string) => ({ follow, text, at: 0.95, from: { at: 0.14, o: 1 }, o: 0, cls: "is-active", dur: 300 });
const draw = (cls = "", delay = 0) => ({ p: 1, from: { p: 0 }, cls, delay, dur: 380 });
// R1 is the old version: filtered out before indexing
const corpus = (cls = "") => ({ r1: { cls: "is-out", o: 0.55 }, r2: { cls }, p2: { cls } });

export const lesson: Lesson = {
  track: "ai", topic: "ai-capstone", slug: "returns-policy-assistant",
  title: { vi: "Trợ lý RAG chính sách đổi trả", en: "RAG assistant for returns policy" },
  added: "2026-11-29",
  summary: { vi: "Kho có chính sách đổi trả 14 ngày ở v1 và 30 ngày ở v2. Release chỉ phục vụ v2.", en: "The corpus includes a 14-day returns policy in v1 and a 30-day policy in v2. The release serves v2 only." },
  level: "hard", minutes: 8, time: "Python", memory: "TF-IDF + Versioned RAG",
  goal: { vi: "Theo dõi Pickup abstain.", en: "Follow Pickup abstain." },
  codeLang: "Python",
  code: [
    "from sklearn.feature_extraction.text import TfidfVectorizer",
    "docs=[",
    "    (\"R1\",1,\"Return unopened goods within 14 days.\"),",
    "    (\"R2\",2,\"Return unopened goods within 30 days.\"),",
    "    (\"P2\",2,\"Refund timing after inspection is 3 days.\"),",
    "]",
    "active=[(key,text) for key,version,text in docs if version==2]",
    "encoder=TfidfVectorizer(stop_words=\"english\")",
    "index=encoder.fit_transform([text for _,text in active])",
    "cases=[",
    "    (\"Can I return unopened goods?\", \"R2\"),",
    "    (\"What is the refund timing?\", \"P2\"),",
    "    (\"Do you offer doorstep pickup?\", None),",
    "]",
    "hits=0",
    "for query,gold in cases:",
    "    scores=(index @ encoder.transform([query]).T).toarray().ravel()",
    "    key,text=active[int(scores.argmax())] if scores.max()&gt;=.15 else (None,\"insufficient evidence\")",
    "    assert key==gold",
    "    hits+=int(gold is not None and key==gold)",
    "    print(key,text)",
    "print(\"recall@1\",hits/sum(gold is not None for _,gold in cases))",
  ],
  watch: [{ key: "focus", label: { vi: "Đang xét", en: "In focus" } }],
  practice: [
    { src: "Microsoft Learn", name: "RAG and Generative AI", lv: "★☆☆", url: "https://learn.microsoft.com/en-us/azure/search/retrieval-augmented-generation-overview" },
  ],
  sceneOptions: { unit: 62 },
  legend: [
    { cls: "acc", label: { vi: "đang truy hồi", en: "retrieving" } },
    { cls: "ac", label: { vi: "đạt trên fixture", en: "passes on fixture" } },
    { cls: "tle", label: { vi: "thiếu nguồn", en: "no evidence" } },
    { cls: "dim", label: { vi: "bản cũ v1", en: "old v1" } },
  ],
  entrance: ["client", "enc", "db", "r1", "r2", "p2"],
  steps: [
    {
      title: { vi: "Dựng kho theo phiên bản", en: "Build a versioned corpus" }, kind: "problem",
      body: { vi: "Kho có chính sách đổi trả 14 ngày ở v1 và 30 ngày ở v2. Release chỉ phục vụ v2.", en: "The corpus includes a 14-day returns policy in v1 and a 30-day policy in v2. The release serves v2 only." },
      lines: [1, 2, 3, 4, 5, 6], watch: { focus: "Policy v1 / v2" }, verdict: "run", fit: "all",
      scene: {
        client: { text: "returns?", o: 0.6 }, enc: { o: 0.6 }, db: { text: "empty" },
        r1: { cls: "is-warn" }, r2: { cls: "is-active" }, p2: { cls: "is-active" },
      },
    },
    {
      title: { vi: "Lập Index từ nguồn đang hiệu lực", en: "Index the active policy text" }, kind: "concept",
      body: { vi: "Lọc version trước, sau đó fit TF-IDF trên hai đoạn v2. Query đi qua cùng Vectorizer với Document.", en: "Filter the version first, then fit TF-IDF on the two v2 passages. Queries use the same vectorizer as documents." },
      lines: [7, 8, 9, 17], watch: { focus: "TF-IDF index" }, verdict: "run", fit: "all",
      scene: {
        client: { text: "returns?", o: 0.6 }, enc: { cls: "is-active" }, db: { cls: "is-active", text: "R2 · P2", delay: 640 },
        ...corpus("is-active"),
        r2db: draw("", 200), p2db: draw("", 200), a: send("r2db", "v2"),
      },
    },
    {
      title: { vi: "Trả đoạn có nguồn rồi mới sinh câu", en: "Return sourced evidence before generating" }, kind: "step",
      body: { vi: "Truy vấn về unopened goods lấy 30 ngày từ R2. Refund timing lấy 3 ngày từ P2. Fixture trả thẳng đoạn nguồn làm Baseline.", en: "The unopened-goods query gets 30 days from R2. Refund timing gets three days from P2. The fixture returns the source passage as an extractive baseline." },
      lines: [17, 18, 21], watch: { focus: "Cite R2 / P2" }, verdict: "run", fit: "all",
      scene: {
        client: { text: "2 queries", cls: "is-active" }, enc: { cls: "is-active" }, db: { text: "R2 · P2" },
        ...corpus(),
        ev: { o: 1, text: "R2: 30 days", cls: "is-active", delay: 640 }, ev2: { o: 1, text: "P2: 3 days", cls: "is-active", delay: 640 },
        r2db: { p: 1 }, p2db: { p: 1 }, c2e: draw(), e2d: draw("", 200), e2v: draw("", 320), e2v2: draw("", 320),
        a: pass("c2e", "query"), b: send("e2v", "R2", "is-active", 500), c: send("e2v2", "P2", "is-active", 500),
      },
    },
    {
      title: { vi: "Kiểm tra nhóm thiếu nguồn", en: "Check unsupported questions" }, kind: "answer",
      body: { vi: "Pickup có điểm thấp hơn ngưỡng demo nên trả insufficient evidence. Hai câu có đáp án đều tìm đúng đoạn, Recall@1 bằng 1 trên fixture.", en: "Pickup falls below the fixture cutoff and returns insufficient evidence. Both answerable queries retrieve gold passages, so recall@1 is one." },
      lines: [13, 18, 19, 22], watch: { focus: "Pickup abstain" }, verdict: "ac", fit: "all",
      scene: {
        client: { text: "pickup?", cls: "is-active" }, enc: { cls: "is-active" }, db: { text: "R2 · P2" },
        ...corpus(),
        ev: { o: 1, text: "insufficient evidence", cls: "is-warn", delay: 640, fx: "shake" },
        recall: { o: 1, cls: "is-good", from: { o: 0, s: 0.7 }, delay: 900, ease: "back" },
        r2db: { p: 1 }, p2db: { p: 1 }, c2e: draw(), e2d: draw("", 200), e2v: draw("v-lt", 320),
        a: pass("c2e", "pickup"), b: send("e2v", "0.00", "is-warn", 420),
      },
    },
    {
      title: { vi: "Mở rộng Eval trước khi đổi model", en: "Expand evaluation before changing the model" }, kind: "recap",
      body: { vi: "Thêm câu diễn đạt lại, quyền truy cập khác và phiên bản mới. Khi đưa đoạn truy hồi vào LLM, kiểm tra từng claim theo Citation trên cùng Eval Set.", en: "Add paraphrases, different access rights, and a new version. When using retrieved text with an LLM, check each claim against its citation on the same evaluation set." },
      lines: [10, 17, 19, 22], watch: { focus: "Grounding gate" }, verdict: "ac", fit: "all",
      scene: {
        client: { text: "paraphrase?", cls: "is-active" }, enc: {}, db: { text: "R2 · P2" },
        ...corpus(),
        ev: { o: 1, text: "R2: 30 days" }, llm: { o: 1, cls: "is-active", from: { o: 0, s: 0.7 }, delay: 300, ease: "back" },
        r2db: { p: 1 }, p2db: { p: 1 }, c2e: { p: 1 }, e2d: { p: 1 }, e2v: { p: 1 },
        v2l: draw("", 500), l2c: draw("v-eq", 700), a: send("v2l", "R2", "is-active", 640),
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("client", { shape: shapes.browser({ label: "returns?" }), x: -4.9, y: 0, shadow: true });
  scene.add("enc", { shape: shapes.entity({ icon: "vector", title: "ENCODER", label: "TF-IDF" }), x: 0, y: 0, shadow: true });
  scene.add("db", { shape: shapes.db({ title: "INDEX", label: "empty" }), x: 4.6, y: 0, shadow: true });
  scene.add("r1", { shape: shapes.tile({ icon: "doc", label: "R1 · v1", sub: "14 days" }), x: 3, y: 7, shadow: true });
  scene.add("r2", { shape: shapes.tile({ icon: "doc", label: "R2 · v2", sub: "30 days" }), x: 4.6, y: 7, shadow: true });
  scene.add("p2", { shape: shapes.tile({ icon: "doc", label: "P2 · v2", sub: "3 days" }), x: 6.2, y: 7, shadow: true });
  scene.add("ev", { shape: shapes.doc({ title: "EVIDENCE", label: "R2: 30 days", w: 200 }), x: 0, y: 7, o: 0, shadow: true });
  scene.add("ev2", { shape: shapes.doc({ title: "EVIDENCE", label: "P2: 3 days" }), x: -4.9, y: 7, o: 0, shadow: true });
  scene.add("llm", { shape: shapes.model({ title: "LLM", label: "answer + cite", sub: "claim = cite?", w: 180 }), x: -4.9, y: 7, o: 0, shadow: true });
  scene.add("recall", { shape: shapes.pill({ text: "recall@1 = 1.0" }), x: -4.9, y: 6, o: 0 });
  for (const id of ["a", "b", "c"]) scene.add(id, { shape: shapes.packet({ text: "query" }), o: 0, at: 0.5 });
  scene.link("c2e", { from: "client", to: "enc", anchor: "center", arrow: true, bend: 0 });
  scene.link("e2d", { from: "enc", to: "db", anchor: "center", arrow: true, bend: 0 });
  scene.link("r2db", { from: "r2", to: "db", anchor: "center", arrow: true, bend: 0 });
  scene.link("p2db", { from: "p2", to: "db", anchor: "center", arrow: true, bend: 0 });
  scene.link("e2v", { from: "enc", to: "ev", anchor: "center", arrow: true, bend: 0 });
  scene.link("e2v2", { from: "enc", to: "ev2", anchor: "center", arrow: true, bend: 0 });
  scene.link("v2l", { from: "ev", to: "llm", anchor: "center", arrow: true, bend: 0 });
  scene.link("l2c", { from: "llm", to: "client", anchor: "center", arrow: true, bend: 0 });
}

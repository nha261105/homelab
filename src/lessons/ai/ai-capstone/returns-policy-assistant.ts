import type { Lesson } from "../../../lib/types";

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
  steps: [
    {
      title: { vi: "Dựng kho theo phiên bản", en: "Build a versioned corpus" }, kind: "problem",
      body: { vi: "Kho có chính sách đổi trả 14 ngày ở v1 và 30 ngày ở v2. Release chỉ phục vụ v2.", en: "The corpus includes a 14-day returns policy in v1 and a 30-day policy in v2. The release serves v2 only." },
      lines: [1, 2, 3, 4, 5, 6], watch: { focus: "Policy v1 / v2" }, verdict: "run", fit: "all",
      scene: {
        n0: { cls: "is-active" },
        n1: { o: 0.58 },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
      },
    },
    {
      title: { vi: "Lập Index từ nguồn đang hiệu lực", en: "Index the active policy text" }, kind: "concept",
      body: { vi: "Lọc version trước, sau đó fit TF-IDF trên hai đoạn v2. Query đi qua cùng Vectorizer với Document.", en: "Filter the version first, then fit TF-IDF on the two v2 passages. Queries use the same vectorizer as documents." },
      lines: [7, 8, 9, 17], watch: { focus: "TF-IDF index" }, verdict: "run", fit: "all",
      scene: {
        n1: { cls: "is-active" },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        e01: { p: 1, from: { p: 0 }, dur: 500 },
      },
    },
    {
      title: { vi: "Trả đoạn có nguồn rồi mới sinh câu", en: "Return sourced evidence before generating" }, kind: "step",
      body: { vi: "Truy vấn về unopened goods lấy 30 ngày từ R2. Refund timing lấy 3 ngày từ P2. Fixture trả thẳng đoạn nguồn làm Baseline.", en: "The unopened-goods query gets 30 days from R2. Refund timing gets three days from P2. The fixture returns the source passage as an extractive baseline." },
      lines: [17, 18, 21], watch: { focus: "Cite R2 / P2" }, verdict: "run", fit: "all",
      scene: {
        n2: { cls: "is-active" },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        e01: { p: 1 },
        e12: { p: 1, from: { p: 0 }, dur: 500 },
      },
    },
    {
      title: { vi: "Kiểm tra nhóm thiếu nguồn", en: "Check unsupported questions" }, kind: "answer",
      body: { vi: "Pickup có điểm thấp hơn ngưỡng demo nên trả insufficient evidence. Hai câu có đáp án đều tìm đúng đoạn, Recall@1 bằng 1 trên fixture.", en: "Pickup falls below the fixture cutoff and returns insufficient evidence. Both answerable queries retrieve gold passages, so recall@1 is one." },
      lines: [13, 18, 19, 22], watch: { focus: "Pickup abstain" }, verdict: "ac", fit: "all",
      scene: {
        n3: { cls: "is-good" },
        n4: { o: 0.58 },
        e01: { p: 1 },
        e12: { p: 1 },
        e23: { p: 1, from: { p: 0 }, dur: 500 },
      },
    },
    {
      title: { vi: "Mở rộng Eval trước khi đổi model", en: "Expand evaluation before changing the model" }, kind: "recap",
      body: { vi: "Thêm câu diễn đạt lại, quyền truy cập khác và phiên bản mới. Khi đưa đoạn truy hồi vào LLM, kiểm tra từng claim theo Citation trên cùng Eval Set.", en: "Add paraphrases, different access rights, and a new version. When using retrieved text with an LLM, check each claim against its citation on the same evaluation set." },
      lines: [10, 17, 19, 22], watch: { focus: "Grounding gate" }, verdict: "ac", fit: "all",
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
  scene.add("n0", { shape: shapes.block({ label: "Policy v1 / v2", w: 140, h: 40 }), x: -1.65, y: 0, shadow: true });
  scene.add("n1", { shape: shapes.block({ label: "TF-IDF index", w: 122, h: 40 }), x: 1.65, y: 0, shadow: true });
  scene.add("n2", { shape: shapes.block({ label: "Cite R2 / P2", w: 122, h: 40 }), x: 1.65, y: 2.5, shadow: true });
  scene.add("n3", { shape: shapes.block({ label: "Pickup abstain", w: 140, h: 40 }), x: -1.65, y: 2.5, shadow: true });
  scene.add("n4", { shape: shapes.block({ label: "Grounding gate", w: 140, h: 40 }), x: 0, y: 5, shadow: true });
  scene.link("e01", { from: "n0", to: "n1", anchor: "center", arrow: true, bend: 0 });
  scene.link("e12", { from: "n1", to: "n2", anchor: "center", arrow: true, bend: 0 });
  scene.link("e23", { from: "n2", to: "n3", anchor: "center", arrow: true, bend: 0 });
  scene.link("e34", { from: "n3", to: "n4", anchor: "center", arrow: true, bend: 0 });
}

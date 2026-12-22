import type { Lesson } from "../../../lib/types";

const draw = (delay = 0, cls = "") => ({ p: 1, from: { p: 0 }, delay, dur: 340, cls });
const ask = (text: string) => ({ follow: "qr", text, at: 0.55, from: { at: 0.15, o: 0 }, o: 1, dur: 420 });
const hit = (text: string, cls = "", delay = 0, o = 1) => ({ text, cls, delay, o });
/** The top-k window over the ranked list: k cells wide, starting at rank 1. */
const topK = (k: number) => ({ win: { x: 3 + (k - 1) / 2, w: 62 * k, o: 1, dur: 520 }, kl: { text: `k = ${k}`, x: 3 + (k - 1) / 2, o: 1, dur: 520 } });
const recall = (text: string, value: number, cls = "", delay = 640) => ({ text, w: value * 180, cls, delay, dur: 420 });
const noTopK = { win: { o: 0 }, kl: { text: "k = 1", o: 0 } };

export const lesson: Lesson = {
  track: "ai", topic: "embeddings", slug: "top-k-and-retrieval-recall",
  title: { vi: "Top-k và Retrieval Recall", en: "Top-k and retrieval recall" },
  added: "2026-11-29",
  summary: { vi: "Câu hỏi returns có hai đoạn đúng D2 và D4. Gold Set dùng để đánh giá Retriever.", en: "The returns query has two relevant passages, D2 and D4. The gold set evaluates retrieval." },
  level: "medium", minutes: 8, time: "Python", memory: "Recall@k",
  goal: { vi: "Theo dõi Recall@3 0.5.", en: "Follow Recall@3 0.5." },
  codeLang: "Python",
  code: [
    "gold = {\"returns\": {\"D2\",\"D4\"}, \"payment\": {\"D1\"}, \"unknown\":set()}",
    "retrieved = {\"returns\":[\"D3\",\"D2\",\"D1\"],\"payment\":[\"D1\",\"D3\"],\"unknown\":[\"D3\"]}",
    "def recall(truth, ranking, k):",
    "    return len(truth &amp; set(ranking[:k])) / len(truth) if truth else None",
    "for question,truth in gold.items():",
    "    print(question, recall(truth,retrieved[question],1), recall(truth,retrieved[question],3))",
  ],
  watch: [{ key: "focus", label: { vi: "Retrieval", en: "Retrieval" } }],
  practice: [
    { src: "Sentence Transformers", name: "Evaluation", lv: "★☆☆", url: "https://sbert.net/docs/package_reference/sentence_transformer/evaluation.html" },
  ],
  sceneOptions: { unit: 62 },
  entrance: ["query", "ret", "g2", "g4", "rec"],
  steps: [
    {
      title: { vi: "Gán danh sách đoạn liên quan", en: "Label relevant passages" }, kind: "problem",
      body: { vi: "Câu hỏi returns có hai đoạn đúng D2 và D4. Gold Set dùng để đánh giá Retriever.", en: "The returns query has two relevant passages, D2 and D4. The gold set evaluates retrieval." },
      lines: [1], watch: { focus: "Gold D2, D4" }, verdict: "run", fit: "all",
      scene: {
        ...noTopK, query: { text: "returns" }, r0: hit("—"), r1: hit("—"), r2: hit("—"), rec: recall("recall@k", 0, "", 0),
        g2: { cls: "is-active" }, g4: { cls: "is-active", delay: 160 }, ab: { o: 0 }, gl: { text: "gold" },
      },
    },
    {
      title: { vi: "Đo ở một kết quả", en: "Evaluate one result" }, kind: "concept",
      body: { vi: "Vị trí đầu là D3 nên không có đoạn liên quan. Recall@1 bằng 0/2.", en: "D3 ranks first and is irrelevant. Recall@1 is 0/2." },
      lines: [2], watch: { focus: "Top-1: D3" }, verdict: "run", fit: "all",
      scene: {
        ...topK(1), query: { text: "returns", cls: "is-active" }, qr: draw(), pkt: ask("returns"), rr: draw(320),
        r0: hit("D3", "is-bad", 640), r1: hit("D2", "", 720, 0.5), r2: hit("D1", "", 800, 0.5),
        rec: recall("@1 = 0/2", 0, "is-bad", 900), ab: { o: 0 }, gl: { text: "gold" },
      },
    },
    {
      title: { vi: "Mở rộng phạm vi tìm", en: "Include three results" }, kind: "step",
      body: { vi: "Top-3 chứa D3, D2, D1. Giao với Gold Set có đúng D2.", en: "The top three are D3, D2, and D1. Their intersection with gold contains only D2." },
      lines: [3], watch: { focus: "Top-3" }, verdict: "run", fit: "all",
      scene: {
        ...topK(3), query: { text: "returns" }, qr: { p: 1 }, rr: { p: 1 }, r0: hit("D3"), r1: hit("D2", "is-good", 520), r2: hit("D1", "", 360),
        rec: recall("recall@3", 0, "", 0), m: draw(520, "v-eq"), g2: { cls: "is-good", delay: 800 }, ab: { o: 0 }, gl: { text: "gold" },
      },
    },
    {
      title: { vi: "Chia cho đúng mẫu số", en: "Use the right denominator" }, kind: "answer",
      body: { vi: "Recall@3 là một trên hai đoạn liên quan, bằng 0,5. Mẫu số là số đoạn trong Gold, không phải ba vị trí.", en: "Recall@3 is one out of two relevant passages, or 0.5. Its denominator is gold-set size, not the cutoff of three." },
      lines: [5], watch: { focus: "Recall@3 0.5" }, verdict: "ac", fit: "all",
      scene: {
        ...topK(3), query: { text: "returns" }, qr: { p: 1 }, rr: { p: 1 }, r0: hit("D3", "is-out"), r1: hit("D2", "is-good"), r2: hit("D1", "is-out"),
        m: { p: 1, cls: "v-eq" }, g2: { cls: "is-good" }, g4: { cls: "is-bad", delay: 320, fx: "shake" },
        gr: draw(400, "v-eq"), rec: recall("@3 = 1/2", 0.5, "is-warn"), ab: { o: 0 }, gl: { text: "gold" },
      },
    },
    {
      title: { vi: "Báo riêng câu không có nguồn", en: "Track unsupported queries separately" }, kind: "recap",
      body: { vi: "Với unknown không có Gold Evidence, code trả None cho Recall. Dùng bài đánh giá Abstention cho nhóm đó.", en: "The unknown query has no gold evidence, so recall is undefined in the script. Use a separate abstention evaluation for this group." },
      lines: [6], watch: { focus: "No evidence" }, verdict: "ac", fit: "all",
      scene: {
        ...topK(1), query: { text: "unknown", cls: "is-active" }, qr: draw(), pkt: ask("unknown"), rr: draw(320),
        r0: hit("D3", "is-warn", 520), r1: hit("—", "", 0, 0), r2: hit("—", "", 0, 0),
        g2: { o: 0 }, g4: { o: 0 }, gl: { text: "gold = ∅", cls: "v-lt" }, rec: recall("None", 0, "is-out"),
        ra: draw(640), ab: { o: 1, cls: "is-active", from: { o: 0 }, delay: 900 },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("query", { shape: shapes.browser({ title: "QUERY", label: "returns" }), x: -4.6, y: 0, shadow: true });
  scene.add("ret", { shape: shapes.entity({ icon: "search", title: "APP", label: "retriever" }), x: 0, y: 0, shadow: true });
  scene.add("win", { shape: shapes.frame({ h: 60, top: -53 }), x: 3, y: 0, o: 0, w: 62 });
  for (let i = 0; i < 3; i++) scene.add(`r${i}`, { shape: shapes.block({ label: "—", w: 50, h: 40 }), x: 3 + i, y: 0, shadow: true });
  for (let i = 0; i < 3; i++) scene.add(`n${i}`, { shape: shapes.pill({ text: `#${i + 1}` }), x: 3 + i, y: -2 });
  scene.add("kl", { shape: shapes.pill({ text: "k = 1" }), x: 3, y: -3.4, o: 0 });
  scene.add("g2", { shape: shapes.tile({ icon: "chunk", label: "D2" }), x: 3.2, y: 4.5, shadow: true });
  scene.add("g4", { shape: shapes.tile({ icon: "chunk", label: "D4" }), x: 4.8, y: 4.5, shadow: true });
  scene.add("gl", { shape: shapes.pill({ text: "gold" }), x: 4, y: 6.7 });
  scene.add("rec", { shape: shapes.bar({ maxW: 180, label: "recall@k" }), x: 0, y: 4.5, w: 0 });
  scene.add("ab", { shape: shapes.entity({ icon: "eval", title: "EVAL", label: "abstention" }), x: 0, y: 9, o: 0, shadow: true });

  const edge = (id: string, from: string, to: string) => scene.link(id, { from, to, anchor: "center", arrow: true, bend: 0 });
  edge("qr", "query", "ret"); edge("rr", "ret", "r0"); edge("m", "r1", "g2"); edge("gr", "g2", "rec"); edge("ra", "rec", "ab");
  scene.add("pkt", { shape: shapes.packet({ text: "returns" }), x: -4.6, y: 0, o: 0 });
}
